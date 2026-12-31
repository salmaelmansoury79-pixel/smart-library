import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BookCard } from '../../components/BookCard';
import { FilterChip } from '../../components/FilterChip';
import { StateMessage } from '../../components/StateMessage';
import { api } from '../../services/api';
import { Book } from '../../types';
import { BOOK_CATEGORIES, filterBooks } from '../../utils/libraryHelpers';

export default function CatalogueScreen() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getBooks();
      setBooks(data);
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement du catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBooks();
    }, [loadBooks])
  );

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(books.map((b) => b.category)));
    return ['Toutes', ...Array.from(new Set([...BOOK_CATEGORIES, ...dynamic]))];
  }, [books]);

  const filteredBooks = useMemo(
    () => filterBooks(books, search, category, onlyAvailable),
    [books, search, category, onlyAvailable]
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Rechercher par titre ou auteur..."
        value={search}
        onChangeText={setSearch}
        clearButtonMode="while-editing"
      />

      <View style={styles.availabilityRow}>
        <FilterChip
          label="Tous"
          selected={!onlyAvailable}
          onPress={() => setOnlyAvailable(false)}
        />
        <FilterChip
          label="Disponibles"
          selected={onlyAvailable}
          onPress={() => setOnlyAvailable(true)}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((cat) => (
          <FilterChip
            key={cat}
            label={cat}
            selected={category === cat}
            onPress={() => setCategory(cat)}
          />
        ))}
      </ScrollView>

      {loading || error ? (
        <StateMessage loading={loading} error={error} onRetry={loadBooks} />
      ) : (
        <FlatList
          data={filteredBooks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <BookCard
              book={item}
              onPress={() => router.push(`/books/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <StateMessage emptyMessage="Aucun livre ne correspond à votre recherche." />
          }
        />
      )}

      <Pressable
        style={styles.fab}
        onPress={() => router.push('/books/form')}
      >
        <Text style={styles.fabText}>+ Nouveau livre</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', padding: 14 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginBottom: 10,
  },
  availabilityRow: { flexDirection: 'row', marginBottom: 4 },
  categoryScroll: { maxHeight: 44, marginBottom: 8 },
  categoryContent: { alignItems: 'center' },
  listContent: { paddingBottom: 80 },
  fab: {
    position: 'absolute',
    bottom: 18,
    right: 18,
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 28,
    elevation: 4,
  },
  fabText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});