import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Image, Linking, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { upcomingEvents } from '../events';
import { daNangBounds, findDaNangLandmark, isInDaNangMap, normalizePlaceName } from '../daNangMap';
import EventMap from './EventMap';

const categories = [
  { id: 'Sports', color: '#EE684A', icon: 'basketball-outline' },
  { id: 'Music', color: '#5669FF', icon: 'musical-note' },
  { id: 'Food', color: '#29D697', icon: 'restaurant-outline' },
  { id: 'Art', color: '#00A3B0', icon: 'color-palette-outline' },
];

async function getCurrentCoordinate() {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      const error = new Error('Location requires a secure connection.');
      error.code = 'INSECURE_CONTEXT';
      throw error;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      throw new Error('Location is not supported in this browser.');
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
        reject,
        { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
      );
    });
  }

  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    const error = new Error('Location permission was denied.');
    error.code = 'PERMISSION_DENIED';
    throw error;
  }

  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
  return { latitude: coords.latitude, longitude: coords.longitude };
}

function getLocationErrorMessage(error) {
  if (error.code === 'INSECURE_CONTEXT') {
    return 'Location access requires HTTPS or localhost.';
  }
  if (error.code === 'PERMISSION_DENIED' || error.code === 1) {
    return 'Allow location access in your browser or device settings.';
  }
  if (error.code === 3) {
    return 'Location request timed out. Please try again.';
  }
  return 'Your location is unavailable. Check your device settings.';
}

export default function MapViewScreen({
  onBack, onEventPress, bookmarkedIds, onToggleBookmark, pinLocationOnOpen, onPinLocationHandled,
}) {
  const [category, setCategory] = useState(null);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [camera, setCamera] = useState({});
  const [userLocation, setUserLocation] = useState(null);
  const [pinnedLocation, setPinnedLocation] = useState(null);
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState('');
  const [satellite, setSatellite] = useState(false);
  const activeSearch = useRef(null);
  const searchInput = useRef(null);
  const searchCache = useRef(new Map());

  const events = useMemo(() => {
    const search = normalizePlaceName(query);
    return upcomingEvents.filter((event) =>
      isInDaNangMap(event.coordinate) &&
      (!category || event.category === category) &&
      [event.title, event.location, event.category].some((value) => value && normalizePlaceName(value).includes(search))
    );
  }, [category, query]);

  const selected = events.find((event) => event.id === selectedId) ?? events[0];
  const selectPin = useCallback((eventId) => setSelectedId(eventId), []);

  useEffect(() => {
    if (!events.some((event) => event.id === selectedId)) {
      setSelectedId(events[0]?.id ?? null);
    }
  }, [events, selectedId]);

  useEffect(() => {
    if (pinLocationOnOpen) {
      locate(true);
    }
  }, [pinLocationOnOpen]);

  useEffect(() => () => activeSearch.current?.abort(), []);

  async function locate(addPin = false) {
    setLocating(true);
    setMessage('');
    try {
      const coordinate = await getCurrentCoordinate();
      setUserLocation(coordinate);
      setCamera({ coordinate, zoom: 16 });
      if (addPin) {
        setPinnedLocation(coordinate);
        setMessage('Pin added at your current location.');
      }
    } catch (error) {
      setMessage(getLocationErrorMessage(error));
    } finally {
      setLocating(false);
      if (addPin) {
        onPinLocationHandled?.();
      }
    }
  }

  async function searchMap() {
    const search = query.trim();
    if (!search || activeSearch.current) return;

    searchInput.current?.blur();
    setMessage('');
    setSearchResult(null);
    if (events.length > 0) {
      setSelectedId(events[0].id);
      setCamera({ coordinate: events[0].coordinate, zoom: 15 });
      return;
    }

    const key = normalizePlaceName(search);
    const known = findDaNangLandmark(key) ?? searchCache.current.get(key);
    if (known) {
      setSearchResult(known);
      setCamera({ coordinate: known.coordinate, zoom: 16 });
      return;
    }

    const controller = new AbortController();
    activeSearch.current = controller;
    setSearching(true);
    try {
      const { west, south, east, north } = daNangBounds;
      const bbox = [west, south, east, north].join(',');
      const url = `https://photon.komoot.io/api/?limit=5&bbox=${bbox}&q=${encodeURIComponent(search)}`;
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Place search failed with status ${response.status}.`);
      }

      const { features } = await response.json();
      if (controller.signal.aborted) return;
      const result = features.map(({ geometry, properties }) => {
        const [longitude, latitude] = geometry.coordinates;
        return {
          name: properties.name || search,
          coordinate: { latitude, longitude },
        };
      }).find(({ coordinate }) => isInDaNangMap(coordinate));
      if (!result) {
        setMessage('Không tìm thấy địa điểm. Thử tên đường hoặc địa điểm khác ở Đà Nẵng.');
        return;
      }

      searchCache.current.set(key, result);
      setSearchResult(result);
      setCamera({ coordinate: result.coordinate, zoom: 16 });
    } catch {
      if (!controller.signal.aborted) {
        setMessage('Không thể tìm địa điểm. Kiểm tra kết nối rồi thử lại.');
      }
    } finally {
      if (activeSearch.current === controller) {
        activeSearch.current = null;
        setSearching(false);
      }
    }
  }

  async function openDirections() {
    setMessage('');
    try {
      const { latitude, longitude } = (searchResult ?? selected).coordinate;
      const destination = `${latitude},${longitude}`;
      const origin = userLocation
        ? `&origin=${userLocation.latitude},${userLocation.longitude}`
        : '';
      await Linking.openURL(`https://www.google.com/maps/dir/?api=1${origin}&destination=${encodeURIComponent(destination)}`);
    } catch {
      setMessage('Directions could not be opened.');
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <EventMap
        events={events}
        selectedId={selected?.id}
        onSelect={selectPin}
        camera={camera}
        userLocation={userLocation}
        pinnedLocation={pinnedLocation}
        searchResult={searchResult}
        satellite={satellite}
      />

      <SafeAreaView style={styles.top} pointerEvents="box-none">
        <View style={styles.topRow}>
          <View style={styles.searchBar}>
            <TouchableOpacity onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back" style={styles.back}>
              <Ionicons name="chevron-back" size={22} color="#120D26" />
            </TouchableOpacity>
            <TextInput
              ref={searchInput}
              accessibilityLabel="Tìm địa điểm ở Đà Nẵng"
              placeholder="Tìm địa điểm ở Đà Nẵng"
              placeholderTextColor="#747688"
              style={styles.search}
              value={query}
              returnKeyType="search"
              onSubmitEditing={searchMap}
              onChangeText={(value) => {
                activeSearch.current?.abort();
                activeSearch.current = null;
                setSearching(false);
                setQuery(value);
                if (!value.trim()) setCamera({});
                setSearchResult(null);
                setMessage('');
              }}
            />
            <TouchableOpacity
              onPress={searchMap}
              disabled={searching || !query.trim()}
              accessibilityRole="button"
              accessibilityLabel="Tìm kiếm"
              accessibilityState={{ busy: searching, disabled: searching || !query.trim() }}
              style={styles.searchButton}
            >
              <Ionicons name="search" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.control}
            onPress={() => locate()}
            disabled={locating}
            accessibilityRole="button"
            accessibilityLabel="My location"
            accessibilityState={{ busy: locating, disabled: locating }}
          >
            <Ionicons name="locate" size={22} color="#5669FF" />
          </TouchableOpacity>
        </View>
        <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
          {categories.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.chip, category === item.id && styles.activeChip]}
              accessibilityRole="button"
              accessibilityLabel={item.id}
              accessibilityState={{ selected: category === item.id }}
              onPress={() => {
                setCategory((current) => current === item.id ? null : item.id);
                setCamera({});
              }}
            >
              <Ionicons name={item.icon} size={17} color={item.color} />
              <Text style={styles.chipLabel}>{item.id}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {(locating || searching || message) && (
          <Text accessibilityLiveRegion="polite" style={styles.notice}>
            {locating ? 'Finding your location…' : searching ? 'Đang tìm địa điểm…' : message}
          </Text>
        )}
      </SafeAreaView>

      <SafeAreaView style={styles.bottom} pointerEvents="box-none">
        <View style={styles.actions} pointerEvents="box-none">
          {Platform.OS !== 'web' && (
            <TouchableOpacity
              style={styles.control}
              accessibilityRole="button"
              accessibilityLabel={satellite ? 'Show street map' : 'Show satellite map'}
              onPress={() => setSatellite((current) => !current)}
            >
              <Ionicons name="layers" size={21} color="#5669FF" />
            </TouchableOpacity>
          )}
          {(searchResult || selected) && (
            <TouchableOpacity style={styles.control} accessibilityRole="button" accessibilityLabel="Open directions" onPress={openDirections}>
              <Ionicons name="navigate" size={21} color="#5669FF" />
            </TouchableOpacity>
          )}
        </View>
        {selected ? (
          <View style={styles.card}>
            <TouchableOpacity style={styles.eventLink} accessibilityRole="button" accessibilityLabel={selected.title} onPress={() => onEventPress(selected)}>
              <Image source={selected.image} style={styles.thumbnail} />
              <View style={styles.eventInfo}>
                <Text style={styles.date}>{selected.date}</Text>
                <Text style={styles.title} numberOfLines={2}>{selected.title}</Text>
                <Text style={styles.location} numberOfLines={1}>{selected.location}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bookmark}
              accessibilityRole="button"
              accessibilityLabel={bookmarkedIds.includes(selected.id) ? 'Remove bookmark' : 'Save bookmark'}
              onPress={() => onToggleBookmark(selected.id)}
            >
              <Ionicons name={bookmarkedIds.includes(selected.id) ? 'bookmark' : 'bookmark-outline'} size={20} color="#EB5757" />
            </TouchableOpacity>
          </View>
        ) : searchResult ? (
          <View style={styles.card}>
            <Ionicons name="location" size={22} color="#5669FF" style={styles.placeIcon} />
            <View style={styles.eventInfo}>
              <Text style={styles.date}>Địa điểm ở Đà Nẵng</Text>
              <Text style={styles.title} numberOfLines={2}>{searchResult.name}</Text>
              <Text style={styles.location}>OpenStreetMap</Text>
            </View>
          </View>
        ) : (
          !query.trim() && <Text style={styles.notice}>Thử tìm Cầu Rồng, Mỹ Khê hoặc Chợ Hàn.</Text>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden', backgroundColor: '#E5E9E5' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1, paddingTop: Platform.OS === 'android' ? 36 : 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 12 },
  searchBar: { flex: 1, minWidth: 0, height: 48, flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: '#FFFFFF' },
  back: { padding: 10 },
  search: { flex: 1, minWidth: 0, height: '100%', paddingRight: 4, color: '#120D26', fontSize: 16 },
  searchButton: { width: 40, height: 40, marginRight: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#453BE5' },
  control: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: '#FFFFFF', elevation: 3 },
  categories: { paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'transparent', backgroundColor: '#FFFFFF' },
  activeChip: { borderColor: '#5669FF', backgroundColor: '#F3F4FF' },
  chipLabel: { color: '#120D26', fontWeight: '600' },
  notice: { alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 10, marginHorizontal: 20, borderRadius: 10, backgroundColor: '#FFFFFF', color: '#120D26' },
  bottom: { position: 'absolute', left: 16, right: 16, bottom: 24, zIndex: 1, gap: 8 },
  actions: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end' },
  card: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 10, elevation: 4 },
  eventLink: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumbnail: { width: 70, height: 70, borderRadius: 10 },
  eventInfo: { flex: 1, gap: 3 },
  placeIcon: { marginHorizontal: 8 },
  date: { fontSize: 12, color: '#4A43EC', fontWeight: '700' },
  title: { fontSize: 14, color: '#120D26', fontWeight: '700' },
  location: { fontSize: 11, color: '#747688' },
  bookmark: { padding: 8 },
});
