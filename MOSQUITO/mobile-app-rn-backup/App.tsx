import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import axios from 'axios';
import { StatusBar } from 'expo-status-bar';

type Story = {
  id: number;
  title: string;
  body: string;
  likes_count: number;
  comments_count: number;
  user?: { name: string };
};

const BACKEND_BASE = 'http://10.0.2.2:8000/api';

export default function App() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStories();
  }, []);

  async function fetchStories() {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${BACKEND_BASE}/stories`);
      const data = response.data.data ?? response.data;
      setStories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Unable to reach backend. Make sure Laravel is running and emulator host uses 10.0.2.2.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.title}>MOSQUITO Mobile</Text>
        <Text style={styles.subtitle}>Story feed from Laravel backend</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={stories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>By {item.user?.name ?? 'Unknown'}</Text>
              <Text style={styles.cardBody} numberOfLines={3}>
                {item.body}
              </Text>
              <Text style={styles.cardFooter}>
                ❤️ {item.likes_count ?? 0} • 💬 {item.comments_count ?? 0}
              </Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No stories available.</Text>}
          contentContainerStyle={stories.length === 0 ? styles.emptyContainer : undefined}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#475569',
  },
  error: {
    color: '#b91c1c',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 10,
  },
  cardBody: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
  },
  cardFooter: {
    marginTop: 12,
    fontSize: 13,
    color: '#475569',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    fontSize: 16,
    color: '#64748b',
  },
});
