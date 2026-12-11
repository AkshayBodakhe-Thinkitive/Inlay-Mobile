import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabBarClearance } from '@/shared/components/GlassTabBar/GlassTabBar';
import PageGround from '@/shared/components/PageGround/PageGround';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import RowCard from '@/shared/components/RowCard/RowCard';
import Section from '@/shared/components/Section/Section';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { usePullToRefresh } from '@/shared/hooks/usePullToRefresh';

import CategoryRow from '../components/CategoryRow/CategoryRow';
import { useCareCatalog } from '../hooks/useCareCatalog';

/**
 * The Care tab (spec 18): everything the patient's physician can order, in categories, each with
 * the partners behind it and the price it starts at.
 */
export default function CareScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { loading, failed, categories, problem, retry, refresh } = useCareCatalog();
  const refreshControl = usePullToRefresh(refresh);

  // TODO: open the category's items list (INLAY-603) once it exists.
  const openCategory = () => {};

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title} accessibilityRole="header">
          Care
        </Text>
      </View>

      <View style={styles.fill}>
        <PageGround />
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: clearance + 32 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}>
          {loading ? (
            <PageMessage>Loading…</PageMessage>
          ) : failed ? (
            <LoadProblem problem={problem} fallback="We couldn’t load the catalog." onRetry={retry} />
          ) : categories.length === 0 ? (
            <PageMessage>Nothing to browse yet</PageMessage>
          ) : (
            <Section
              title="Browse"
              meta={`${categories.length} ${categories.length === 1 ? 'category' : 'categories'}`}>
              <RowCard>
                {categories.map((c) => (
                  <CategoryRow key={c.id} category={c} onPress={openCategory} />
                ))}
              </RowCard>
            </Section>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  header: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    fontFamily: FontFamily.medium,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.content,
  },
  // The signed-in page gutter (16); the column stays 420 wide on a large screen.
  body: {
    width: '100%',
    maxWidth: 420 + 32,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 20,
  },
});
