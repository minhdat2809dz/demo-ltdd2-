import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenLayout from './ScreenLayout';

export default function ProfileScreen({ email, fullName, onBack, onSignOut }) {
  return (
    <ScreenLayout title="Profile" onBack={onBack}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Ionicons name="person-outline" size={36} color="#5669FF" />
        </View>
        {fullName ? <Text style={styles.name}>{fullName}</Text> : null}
        {email ? <Text style={styles.email}>{email}</Text> : null}
      </View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Sign Out" onPress={onSignOut} style={styles.signOut}>
        <Ionicons name="exit-outline" size={20} color="#4A43EC" />
        <Text style={styles.signOutLabel}>Sign Out</Text>
      </TouchableOpacity>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: 8, padding: 24, borderRadius: 16, backgroundColor: '#FFFFFF' },
  avatar: { backgroundColor: '#ECECFF', width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 22, fontWeight: '700', color: '#120D26', textAlign: 'center' },
  email: { fontSize: 16, color: '#747688', textAlign: 'center' },
  signOut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 12, backgroundColor: '#FFFFFF' },
  signOutLabel: { color: '#4A43EC', fontWeight: '700' },
});
