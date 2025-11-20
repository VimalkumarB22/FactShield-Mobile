import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ReportsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Security Reports</Text>
      
      <ScrollView style={styles.reportsContainer}>
        <View style={styles.reportCard}>
          <Text style={styles.reportDate}>Today, 10:30 AM</Text>
          <Text style={styles.reportTitle}>Quick Scan Completed</Text>
          <Text style={styles.reportStatus}>No threats found</Text>
        </View>
        
        <View style={styles.reportCard}>
          <Text style={styles.reportDate}>Yesterday, 14:20 PM</Text>
          <Text style={styles.reportTitle}>Full System Scan</Text>
          <Text style={styles.reportStatus}>Scan completed successfully</Text>
        </View>
        
        <View style={styles.reportCard}>
          <Text style={styles.reportDate}>Dec 12, 09:15 AM</Text>
          <Text style={styles.reportTitle}>App Permission Check</Text>
          <Text style={styles.reportStatus}>3 apps with excessive permissions</Text>
        </View>
      </ScrollView>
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
    marginBottom: 20,
    color: '#333',
  },
  reportsContainer: {
    flex: 1,
  },
  reportCard: {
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
  reportDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  reportStatus: {
    fontSize: 14,
    color: '#4CD964',
  },
});