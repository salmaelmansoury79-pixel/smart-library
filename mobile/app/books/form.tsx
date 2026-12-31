import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FilterChip } from '../../components/FilterChip';
import { StateMessage } from '../../components/StateMessage';
import { api } from '../../services/api';
import { BOOK_CATEGORIES, validateBookForm } from '../../utils/libraryHelpers';

export default function BookFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const router = useRouter();
  const navigation = useNavigation();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState(BOOK_CATEGORIES[0]);
  const [totalCopies, setTotalCopies] = useState('1');

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? 'Modifier le livre' : 'Nouveau livre',
    });
  }, [isEditing, navigation]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        const book = await api.getBookById(id);
        setTitle(book.title);
        setAuthor(book.author);
        setCategory(book.category);
        setTotalCopies(String(book.totalCopies));
      } catch (err: any) {
        setFormError(err.message || 'Impossible de charger le livre.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleSubmit = async () => {
    const validationError = validateBookForm(title, author, category, totalCopies);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      const payload = {
        title: title.trim(),
        author: author.trim(),
        category: category.trim(),
        totalCopies: Number(totalCopies),
      };

      if (isEditing && id) {
        await api.updateBook(id, payload);
        Alert.alert('Succès', 'Livre modifié avec succès.');
      } else {
        await api.createBook(payload);
        Alert.alert('Succès', 'Nouveau livre ajouté au catalogue.');
      }
      router.back();
    } catch (err: any) {
      setFormError(err.message || 'Erreur lors de l’enregistrement.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StateMessage loading />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {formError && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{formError}</Text>
        </View>
      )}

      <Text style={styles.label}>Titre *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Structures de données"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Auteur *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: M. El Amrani"
        value={author}
        onChangeText={setAuthor}
      />

      <Text style={styles.label}>Catégorie *</Text>
      <View style={styles.chipsRow}>
        {BOOK_CATEGORIES.map((cat) => (
          <FilterChip
            key={cat}
            label={cat}
            selected={category === cat}
            onPress={() => setCategory(cat)}
          />
        ))}
      </View>

      <Text style={styles.label}>Nombre total d’exemplaires *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: 3"
        keyboardType="number-pad"
        value={totalCopies}
        onChangeText={setTotalCopies}
      />

      <Pressable
        style={[styles.saveBtn, submitting && styles.disabledBtn]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.saveBtnText}>
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </Text>
      </Pressable>

      <Pressable style={styles.cancelBtn} onPress={() => router.back()}>
        <Text style={styles.cancelBtnText}>Annuler</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 16 },
  errorBox: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 14,
  },
  errorText: { color: '#991B1B', fontSize: 13, fontWeight: '600' },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 8,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  saveBtn: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  disabledBtn: { opacity: 0.6 },
  saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  cancelBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  cancelBtnText: { color: '#374151', fontWeight: '600', fontSize: 15 },
});