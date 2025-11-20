import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

export default function ProtectionScreen() {
  const [malwareProtection, setMalwareProtection] = useState(true);
  const [privacyGuard, setPrivacyGuard] = useState(true);
  const [webProtection, setWebProtection] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Protection</Text>
      
      <View style={styles.protectionItem}>
        <View>
          <Text style={styles.protectionTitle}>Malware Protection</Text>
          <Text style={styles.protectionDescription}>Real-time threat detection</Text>
        </View>
        <Switch
          value={malwareProtection}
          onValueChange={setMalwareProtection}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={malwareProtection ? '#007AFF' : '#f4f3f4'}
        />
      </View>
      
      <View style={styles.protectionItem}>
        <View>
          <Text style={styles.protectionTitle}>Privacy Guard</Text>
          <Text style={styles.protectionDescription}>App permission monitoring</Text>
        </View>
        <Switch
          value={privacyGuard}
          onValueChange={setPrivacyGuard}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={privacyGuard ? '#007AFF' : '#f4f3f4'}
        />
      </View>
      
      <View style={styles.protectionItem}>
        <View>
          <Text style={styles.protectionTitle}>Web Protection</Text>
          <Text style={styles.protectionDescription}>Safe browsing</Text>
        </View>
        <Switch
          value={webProtection}
          onValueChange={setWebProtection}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={webProtection ? '#007AFF' : '#f4f3f4'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  protectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  protectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  protectionDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});