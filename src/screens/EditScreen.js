import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { createTodo, updateTodo, deleteTodo } from '../api/todos';
import { useTheme } from '../context/ThemeContext';
import { NOTE_COLORS } from '../constants/colors';

const EditScreen = ({ route, navigation }) => {
  const { colors } = useTheme();
  const existing  = route.params?.todo;
  const isEditing = !!existing;

  const [title,       setTitle]       = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [color,       setColor]       = useState(existing?.color || '#ffffff');
  const [completed,   setCompleted]   = useState(existing?.completed || false);
  const [image,       setImage]       = useState(existing?.image || '');
  const [saving,      setSaving]      = useState(false);

  const pickImage = async () => {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) {
      Alert.alert('Permission required', 'Allow access to your photos to add images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3,
      base64: true,
    });
    if (!result.canceled && result.assets[0].base64) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) return Alert.alert('Validation', 'Please enter a title.');
    if (saving) return;
    setSaving(true);
    try {
      const payload = { title, description, color, completed, image };
      isEditing
        ? await updateTodo(existing._id, payload)
        : await createTodo(payload);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.error || e?.message || 'Failed to save note.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = () => {
    const isArchived = existing?.archived;
    Alert.alert(
      isArchived ? 'Unarchive Note' : 'Archive Note',
      isArchived ? 'Move this note back to your notes?' : 'Move this note to archive?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isArchived ? 'Unarchive' : 'Archive',
          onPress: async () => {
            try {
              await updateTodo(existing._id, { archived: !isArchived });
              navigation.goBack();
            } catch (e) {
              Alert.alert('Error', e?.message || 'Failed to update note.');
            }
          },
        },
      ]
    );
  };

  const handleDelete = () =>
    Alert.alert('Delete Note', 'Are you sure? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await deleteTodo(existing._id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', e?.message || 'Failed to delete note.');
          }
        },
      },
    ]);

  const s = makeStyles(colors);

  return (
    <SafeAreaView style={[s.container, { backgroundColor: color }]}>
      <ScrollView contentContainerStyle={s.inner}>

        <TextInput
          style={s.titleInput}
          placeholder="Title"
          placeholderTextColor={colors.subtext}
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={s.descInput}
          placeholder="Take a note..."
          placeholderTextColor={colors.subtext}
          value={description}
          onChangeText={setDescription}
          multiline
          textAlignVertical="top"
        />

        {/* Image */}
        {image ? (
          <View style={s.imageWrapper}>
            <Image source={{ uri: image }} style={s.imagePreview} resizeMode="cover" />
            <TouchableOpacity style={s.removeImgBtn} onPress={() => setImage('')}>
              <Text style={s.removeImgText}>✕ Remove photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={s.addImgBtn} onPress={pickImage}>
            <Text style={s.addImgText}>📷  Add Photo</Text>
          </TouchableOpacity>
        )}

        {/* Complete toggle */}
        <TouchableOpacity style={s.toggleRow} onPress={() => setCompleted(!completed)}>
          <Text style={s.toggleText}>
            {completed ? '☑  Mark as Incomplete' : '☐  Mark as Complete'}
          </Text>
        </TouchableOpacity>

        {/* Color picker */}
        <Text style={s.colorLabel}>Note Color</Text>
        <View style={s.colorRow}>
          {NOTE_COLORS.map((c) => (
            <TouchableOpacity
              key={c}
              style={[s.colorDot, { backgroundColor: c }, color === c && s.selectedDot]}
              onPress={() => setColor(c)}
            />
          ))}
        </View>

        {/* Save */}
        <TouchableOpacity
          style={[s.saveBtn, saving && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={s.saveBtnText}>
            {saving ? 'Saving...' : isEditing ? '💾  Update Note' : '➕  Save Note'}
          </Text>
        </TouchableOpacity>

        {/* Archive (edit only) */}
        {isEditing && (
          <TouchableOpacity style={s.archiveBtn} onPress={handleArchive}>
            <Text style={s.archiveBtnText}>
              {existing?.archived ? '📤  Unarchive Note' : '📥  Archive Note'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Delete (edit only) */}
        {isEditing && (
          <TouchableOpacity style={s.deleteBtn} onPress={handleDelete}>
            <Text style={s.deleteBtnText}>🗑  Delete Note</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const makeStyles = (colors) => StyleSheet.create({
  container:      { flex: 1 },
  inner:          { padding: 20, paddingBottom: 60 },
  titleInput:     {
    fontSize: 22, fontWeight: '700', color: '#202124', marginBottom: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 8,
  },
  descInput:      { fontSize: 16, color: '#202124', minHeight: 160, marginBottom: 20 },
  imageWrapper:   { marginBottom: 20 },
  imagePreview:   { width: '100%', height: 200, borderRadius: 12 },
  removeImgBtn:   { marginTop: 8, alignSelf: 'flex-end' },
  removeImgText:  { color: '#C62828', fontSize: 14 },
  addImgBtn: {
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
    borderRadius: 10, padding: 14, alignItems: 'center', marginBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  addImgText:     { fontSize: 14, color: colors.subtext },
  toggleRow:      { marginBottom: 24 },
  toggleText:     { fontSize: 15, color: '#5F6368' },
  colorLabel:     { fontSize: 14, color: colors.subtext, marginBottom: 10 },
  colorRow:       { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 30 },
  colorDot:       {
    width: 32, height: 32, borderRadius: 16, margin: 5,
    borderWidth: 1, borderColor: colors.border,
  },
  selectedDot:    { borderWidth: 3, borderColor: '#202124' },
  saveBtn:        {
    backgroundColor: '#FBBC04', padding: 16,
    borderRadius: 12, alignItems: 'center', marginBottom: 12,
  },
  saveBtnText:    { fontSize: 16, fontWeight: '700', color: '#202124' },
  archiveBtn:     {
    backgroundColor: '#E8F0FE', padding: 16,
    borderRadius: 12, alignItems: 'center', marginBottom: 12,
  },
  archiveBtnText: { fontSize: 16, fontWeight: '600', color: '#1967D2' },
  deleteBtn:      {
    backgroundColor: '#FFEBEE', padding: 16,
    borderRadius: 12, alignItems: 'center',
  },
  deleteBtnText:  { fontSize: 16, fontWeight: '600', color: '#C62828' },
});

export default EditScreen;
