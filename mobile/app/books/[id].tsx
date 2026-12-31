import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StateMessage } from '../../components/StateMessage';
import { api } from '../../services/api';
import { Book } from '../../types';

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [book, setBook] = useState<Book | null>(null);
  const [borrower, setBorrower] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBook = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await api.getBookById(id);
      setBook(data);
    } catch (err: any) {
      setError(err.message || 'Livre introuvable.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadBook();
    }, [loadBook])
  );

  const handleBorrow = async () => {
    if (!book) return;
    if (!borrower.trim()) {
      Alert.alert('Champ requis', "Veuillez saisir le nom de l'emprunteur.");
      return;
    }
    try {
      setSubmitting(true);
      await api.borrowBook(book.id, borrower.trim());
      setBorrower('');
      Alert.alert('Succès', 'Emprunt enregistré avec succès.');
      await loadBook();
    } catch (err: any) {
      Alert.alert('Emprunt refusé', err.message || 'Impossible d’emprunter.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!book || book.activeLoans > 0) return;

    Alert.alert(
      'Confirmer la suppression',
      `Voulez-vous vraiment supprimer « ${book.title} » ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              setSubmitting(true);
              await api.deleteBook(book.id);
              Alert.alert('Supprimé', 'Le livre a été supprimé du catalogue.');
              router.back();
            } catch (err: any) {
              Alert.alert('Erreur', err.message || 'Suppression refusée.');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  if (loading || error || !book) {
    return (
      <View style={styles.container}>
        <StateMessage
          loading={loading}
          error={error || 'Livre introuvable.'}
          onRetry={loadBook}
        />
      </View>
    );
  }

  const canBorrow = book.availableCopies > 0;
  const canDelete = book.activeLoans === 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.meta}>Auteur : {book.author}</Text>
        <Text style={styles.meta}>Catégorie : {book.category}</Text>

        <View style={styles.availabilityBox}>
          <Text style={styles.availabilityLabel}>Exemplaires disponibles</Text>
          <Text style={styles.availabilityValue}>
            {book.availableCopies} sur {book.totalCopies}
          </Text>
          <Text style={styles.activeText}>
            {book.activeLoans} emprunt(s) actif(s)
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Nouvel emprunt</Text>
        <TextInput
          style={styles.input}
          placeholder="Nom de l'emprunteur (ex: Y. Alami)"
          value={borrower}
          onChangeText={setBorrower}
          editable={canBorrow && !submitting}
        />
        <Pressable
          style={[
            styles.borrowBtn,
            (!canBorrow || submitting) && styles.disabledBtn,
          ]}
          onPress={handleBorrow}
          disabled={!canBorrow || submitting}
        >
          <Text style={styles.btnText}>
            {canBorrow ? 'Emprunter ce livre' : 'Aucun exemplaire disponible'}
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.editBtn}
        onPress={() => router.push(`/books/form?id=${book.id}`)}
        disabled={submitting}
      >
        <Text style={styles.editBtnText}>Modifier le livre</Text>
      </Pressable>

      <Pressable
        style={[
          styles.deleteBtn,
          (!canDelete || submitting) && styles.disabledBtn,
        ]}
        onPress={handleDelete}
        disabled={!canDelete || submitting}
      >
        <Text style={styles.btnText}>
          {canDelete ? 'Supprimer le livre' : 'Supprimer (indisponible)'}
        </Text>
      </Pressable>

      {!canDelete && (
        <Text style={styles.warningNote}>
          Suppression bloquée tant qu’un emprunt est actif pour ce livre.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#111827', marginBottom: 6 },
  meta: { fontSize: 15, color: '#4B5563', marginBottom: 4 },
  availabilityBox: {
    marginTop: 14,
    backgroundColor: '#EFF6FF',
    padding: 14,
    borderRadius: 10,
  },
  availabilityLabel: { fontSize: 13, color: '#1E40AF', fontWeight: '600' },
  availabilityValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1D4ED8',
    marginTop: 2,
  },
  activeText: { fontSize: 13, color: '#4B5563', marginTop: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 10,
    backgroundColor: '#F9FAFB',
  },
  borrowBtn: {
    backgroundColor: '#15803D',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  editBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1D4ED8',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  editBtnText: { color: '#1D4ED8', fontWeight: '700', fontSize: 15 },
  deleteBtn: {
    backgroundColor: '#DC2626',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledBtn: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  warningNote: {
    fontSize: 12,
    color: '#991B1B',
    textAlign: 'center',
    marginTop: 8,
  },
});