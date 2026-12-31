import { useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { FilterChip } from '../../components/FilterChip';
import { LoanCard } from '../../components/LoanCard';
import { StateMessage } from '../../components/StateMessage';
import { api } from '../../services/api';
import { Loan } from '../../types';

export default function EmpruntsScreen() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [tab, setTab] = useState<'actifs' | 'historique'>('actifs');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [returningId, setReturningId] = useState<string | null>(null);

  const loadLoans = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getLoans();
      setLoans(data);
    } catch (err: any) {
      setError(err.message || 'Impossible de charger les emprunts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLoans();
    }, [loadLoans])
  );

  const displayedLoans = useMemo(() => {
    if (tab === 'actifs') return loans.filter((l) => !l.returnDate);
    return loans.filter((l) => l.returnDate !== null);
  }, [loans, tab]);

  const handleReturn = async (loanId: string) => {
    try {
      setReturningId(loanId);
      await api.returnLoan(loanId);
      Alert.alert('Succès', 'Le retour du livre a été enregistré.');
      await loadLoans();
    } catch (err: any) {
      Alert.alert('Erreur', err.message || 'Impossible d’enregistrer le retour.');
    } finally {
      setReturningId(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabsRow}>
        <FilterChip
          label={`Actifs (${loans.filter((l) => !l.returnDate).length})`}
          selected={tab === 'actifs'}
          onPress={() => setTab('actifs')}
        />
        <FilterChip
          label={`Historique (${loans.filter((l) => l.returnDate !== null).length})`}
          selected={tab === 'historique'}
          onPress={() => setTab('historique')}
        />
      </View>

      {loading || error ? (
        <StateMessage loading={loading} error={error} onRetry={loadLoans} />
      ) : (
        <FlatList
          data={displayedLoans}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <LoanCard
              loan={item}
              onReturn={tab === 'actifs' ? handleReturn : undefined}
              submitting={returningId === item.id}
            />
          )}
          ListEmptyComponent={
            <StateMessage
              emptyMessage={
                tab === 'actifs'
                  ? 'Aucun emprunt actif en cours.'
                  : 'Aucun retour dans l’historique.'
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', padding: 14 },
  tabsRow: { flexDirection: 'row', marginBottom: 12 },
});