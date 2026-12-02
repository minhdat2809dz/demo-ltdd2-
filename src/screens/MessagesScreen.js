import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { demoMessages } from '../demoMessages';
import ScreenLayout from './ScreenLayout';

export default function MessagesScreen({ readIds, onRead, onBack }) {
  const [opened, setOpened] = useState(null);

  return (
    <ScreenLayout title={opened ? 'Message' : 'Messages'} onBack={opened ? () => setOpened(null) : onBack}>
      {opened ? (
        <View style={styles.card}>
          <Text style={styles.sender}>{opened.sender}</Text>
          <Text accessibilityRole="header" style={styles.subject}>{opened.subject}</Text>
          <Text style={styles.body}>{opened.body}</Text>
        </View>
      ) : demoMessages.map((message) => (
        <TouchableOpacity
          key={message.id}
          style={styles.card}
          accessibilityRole="button"
          accessibilityLabel={message.subject}
          onPress={() => {
            onRead(message.id);
            setOpened(message);
          }}
        >
          <View style={styles.row}>
            <Text style={styles.sender}>{message.sender}</Text>
            {!readIds.includes(message.id) && <Text style={styles.unread}>Unread</Text>}
          </View>
          <Text style={styles.subject}>{message.subject}</Text>
          <Text style={styles.body} numberOfLines={1}>{message.body}</Text>
        </TouchableOpacity>
      ))}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 8, borderRadius: 14, backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  sender: { color: '#4A43EC', fontWeight: '600' },
  unread: { color: '#A83F2D', fontWeight: '600' },
  subject: { color: '#120D26', fontSize: 17, fontWeight: '700' },
  body: { color: '#747688', lineHeight: 21 },
});
