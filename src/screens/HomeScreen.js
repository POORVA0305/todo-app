import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getTodos, getArchivedTodos } from '../api/todos';
import TodoCard from '../components/TodoCard';
import { useTheme } from '../context/ThemeContext';

const HomeScreen = ({ navigation }) => {
  const { colors, isDark, toggle } = useTheme();
  const [todos,        setTodos]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);
  const [search,       setSearch]       = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const fetchTodos = async (archived) => {
    try {
      setTodos(archived ? await getArchivedTodos() : await getTodos());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => {
    setLoading(true);
    fetchTodos(showArchived);
  }, [showArchived]));

  const switchTab = (archived) => {
    if (archived === showArchived) return;
    setSearch('');
    setShowArchived(archived);
  };

  const filtered = todos.filter(t =>
    (t.title || '').toLowerCase().includes(search.toLowerCase())
  );

  const s = makeStyles(colors);

  if (loading)
    return (
      <View style={[s.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );

  return (
    <SafeAreaView style={s.container}>

      {/* Header */}
      <View style={s.headerRow}>
        <Text style={s.header}>My Notes</Text>
        <TouchableOpacity onPress={toggle} style={s.themeBtn}>
          <Text style={s.themeIcon}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
      </View>

      {/* Search bar */}
      <View style={s.searchBox}>
        <Text style={s.searchIcon}>🔍</Text>
        <TextInput
          style={s.searchInput}
          placeholder="Search notes..."
          placeholderTextColor={colors.subtext}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={s.clearBtn}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={s.tabRow}>
        <TouchableOpacity
          style={[s.tab, !showArchived && s.activeTab]}
          onPress={() => switchTab(false)}
        >
          <Text style={[s.tabText, !showArchived && s.activeTabText]}>Notes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, showArchived && s.activeTab]}
          onPress={() => switchTab(true)}
        >
          <Text style={[s.tabText, showArchived && s.activeTabText]}>Archived</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {filtered.length === 0 ? (
        <View style={s.centered}>
          <Text style={s.emptyText}>
            {search ? 'No matching notes.' : showArchived ? 'No archived notes.' : 'No notes yet.'}
          </Text>
          {!search && !showArchived && (
            <Text style={s.emptySubText}>Tap + to create one!</Text>
          )}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 6, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchTodos(showArchived); }}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <TodoCard
              item={item}
              colors={colors}
              onPress={() => navigation.navigate('Edit', { todo: item })}
            />
          )}
        />
      )}

      {/* FAB — hidden on archive tab */}
      {!showArchived && (
        <TouchableOpacity
          style={s.fab}
          onPress={() => navigation.navigate('Edit', { todo: null })}
        >
          <Text style={s.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const makeStyles = (colors) => StyleSheet.create({
  container:     { flex: 1, backgroundColor: colors.background },
  headerRow:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 },
  header:        { flex: 1, fontSize: 24, fontWeight: '700', color: colors.text, paddingVertical: 8 },
  themeBtn:      { padding: 8 },
  themeIcon:     { fontSize: 22 },
  searchBox:     {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.searchBg,
    borderRadius: 12, marginHorizontal: 16, marginBottom: 12,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  searchIcon:    { fontSize: 14, marginRight: 8 },
  searchInput:   { flex: 1, fontSize: 15, color: colors.text, padding: 0 },
  clearBtn:      { fontSize: 14, color: colors.subtext, paddingLeft: 8 },
  tabRow:        { flexDirection: 'row', marginHorizontal: 16, marginBottom: 8, gap: 8 },
  tab:           { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  activeTab:     { backgroundColor: colors.primary + '30' },
  tabText:       { fontSize: 14, fontWeight: '500', color: colors.subtext },
  activeTabText: { color: colors.primary, fontWeight: '700' },
  centered:      { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText:     { fontSize: 18, color: colors.subtext, fontWeight: '600' },
  emptySubText:  { fontSize: 14, color: colors.subtext, marginTop: 6 },
  fab: {
    position: 'absolute', bottom: 30, right: 24,
    backgroundColor: colors.primary,
    width: 58, height: 58, borderRadius: 29,
    justifyContent: 'center', alignItems: 'center',
    elevation: 6,
  },
  fabText: { fontSize: 32, color: '#202124', lineHeight: 36 },
});

export default HomeScreen;
