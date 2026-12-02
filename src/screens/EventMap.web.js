import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { daNangCenter } from '../daNangMap';

function coordinates({ latitude, longitude }) {
  return [latitude, longitude];
}

export default function EventMap({ events, selectedId, onSelect, userLocation, pinnedLocation, searchResult, camera }) {
  const container = useRef(null);
  const map = useRef(null);

  useEffect(() => {
    const instance = L.map(container.current, { zoomControl: false }).setView(coordinates(daNangCenter), 12);
    map.current = instance;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(instance);
    window.requestAnimationFrame(() => instance.invalidateSize());
    return () => instance.remove();
  }, []);

  useEffect(() => {
    if (camera.coordinate) {
      map.current.setView(coordinates(camera.coordinate), camera.zoom ?? 13);
    } else if (events.length === 1) {
      map.current.setView(coordinates(events[0].coordinate), 13);
    } else if (events.length > 1) {
      map.current.fitBounds(events.map((event) => coordinates(event.coordinate)), {
        paddingTopLeft: [35, 145],
        paddingBottomRight: [35, 130],
        maxZoom: 13,
      });
    } else {
      map.current.setView(coordinates(daNangCenter), 12);
    }
  }, [camera, events]);

  useEffect(() => {
    const markers = L.layerGroup().addTo(map.current);
    events.forEach((event) => {
      const selected = event.id === selectedId;
      L.circleMarker(coordinates(event.coordinate), {
        radius: selected ? 10 : 8,
        color: '#FFFFFF',
        fillColor: selected ? '#5669FF' : '#EE684A',
        fillOpacity: 1,
        weight: 2,
        bubblingMouseEvents: false,
      }).addTo(markers)
        .bindPopup(`<strong>${event.title}</strong><br>${event.location}`)
        .on('click', () => onSelect(event.id));
    });
    if (userLocation) {
      L.circleMarker(coordinates(userLocation), {
        radius: 7,
        color: '#FFFFFF',
        fillColor: '#1976D2',
        fillOpacity: 1,
        weight: 2,
        interactive: false,
      }).addTo(markers);
    }
    if (pinnedLocation) {
      L.marker(coordinates(pinnedLocation), { title: 'Pinned current location' })
        .addTo(markers)
        .bindPopup('Pinned current location');
    }
    if (searchResult) {
      const label = document.createElement('span');
      label.textContent = searchResult.name;
      L.circleMarker(coordinates(searchResult.coordinate), {
        radius: 10, color: '#FFFFFF', weight: 2, fillColor: '#5669FF', fillOpacity: 1,
      }).addTo(markers).bindPopup(label);
    }
    return () => markers.remove();
  }, [events, onSelect, pinnedLocation, searchResult, selectedId, userLocation]);

  return <div ref={container} aria-label="Event map" style={{ position: 'absolute', inset: 0, zIndex: 0 }} />;
}
