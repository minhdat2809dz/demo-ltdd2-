import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Callout, Marker } from 'react-native-maps';
import { daNangCenter } from '../daNangMap';

export default function EventMap({ events, selectedId, onSelect, userLocation, pinnedLocation, searchResult, camera, satellite }) {
  const map = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready) return;

    if (camera.coordinate) {
      const delta = camera.zoom >= 16 ? 0.012 : 0.09;
      map.current?.animateToRegion({ ...camera.coordinate, latitudeDelta: delta, longitudeDelta: delta });
    } else if (events.length === 1) {
      map.current?.animateToRegion({ ...events[0].coordinate, latitudeDelta: 0.09, longitudeDelta: 0.09 });
    } else if (events.length > 1) {
      map.current?.fitToCoordinates(events.map((event) => event.coordinate), {
        edgePadding: { top: 165, right: 42, bottom: 145, left: 42 },
        animated: true,
      });
    } else {
      map.current?.animateToRegion({ ...daNangCenter, latitudeDelta: 0.17, longitudeDelta: 0.17 });
    }
  }, [ready, camera, events]);

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...daNangCenter, latitudeDelta: 0.17, longitudeDelta: 0.17 }}
      onMapReady={() => setReady(true)}
      mapType={satellite ? 'satellite' : 'standard'}
      showsUserLocation={Boolean(userLocation)}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      moveOnMarkerPress={false}
    >
      {events.map((event) => (
        <Marker
          key={event.id}
          coordinate={event.coordinate}
          accessibilityLabel={event.title}
          pinColor={event.id === selectedId ? '#5669FF' : '#EE684A'}
          onPress={() => onSelect(event.id)}
        >
          <Callout>
            <View>
              <Text style={styles.calloutTitle}>{event.title}</Text>
              <Text style={styles.calloutLocation}>{event.location}</Text>
            </View>
          </Callout>
        </Marker>
      ))}
      {pinnedLocation && (
        <Marker coordinate={pinnedLocation} pinColor="#1976D2" title="Pinned current location" />
      )}
      {searchResult && (
        <Marker coordinate={searchResult.coordinate} title={searchResult.name} />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  calloutTitle: {
    maxWidth: 220,
    color: '#120D26',
    fontWeight: '700',
  },
  calloutLocation: {
    maxWidth: 220,
    marginTop: 3,
    color: '#747688',
  },
});
