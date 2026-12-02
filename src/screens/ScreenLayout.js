import React from 'react';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ScreenLayout({ title, onBack, children }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FE" />
      <View style={styles.header}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color="#120D26" />
        </TouchableOpacity>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20 },
  title: { fontSize: 24, fontWeight: '700', color: '#120D26' },
  content: { padding: 20, gap: 12 },
});
