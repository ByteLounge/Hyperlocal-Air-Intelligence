import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Modal, TextInput, ActivityIndicator, Alert } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const COMMUNITY_POSTS = [
  {
    id: "1",
    title: "Weekend Lake Cleanup Drive",
    city: "Bangalore",
    description: "Join volunteers this Sunday to clean Ulsoor Lake. Help us make our city greener!",
    image: "https://via.placeholder.com/300x180.png?text=Lake+Cleanup",
    formLink: "https://forms.gle/mock-cleanup",
    type: "Volunteer Drive"
  },
  {
    id: "2",
    title: "Say No to Waste Burning",
    city: "Delhi",
    description: "Awareness campaign against open waste burning. Learn why it harms air quality.",
    image: "https://via.placeholder.com/300x180.png?text=No+Waste+Burning",
    formLink: "https://forms.gle/mock-awareness",
    type: "Awareness Campaign"
  },
  {
    id: "3",
    title: "Green Transport Initiative",
    city: "Mumbai",
    description: "Promote cycling and public transport to reduce vehicle emissions in the city.",
    image: "https://via.placeholder.com/300x180.png?text=Green+Transport",
    formLink: "https://forms.gle/mock-transport",
    type: "Awareness Campaign"
  },
  {
    id: "4",
    title: "Plant Trees with Us",
    city: "Goa",
    description: "Join our monthly tree plantation drive. Every tree counts towards cleaner air.",
    image: "https://via.placeholder.com/300x180.png?text=Tree+Planting",
    formLink: "https://forms.gle/mock-trees",
    type: "Volunteer Drive"
  }
];

const CommunityScreen = () => {
  const [posts, setPosts] = useState(COMMUNITY_POSTS);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    city: "",
    description: "",
    imageUrl: "",
    formLink: "",
    type: "Volunteer Drive"
  });

  const handleAddPost = () => {
    if (!formData.title.trim() || !formData.city.trim() || !formData.description.trim()) {
      Alert.alert("Missing Info", "Please fill in title, city, and description.");
      return;
    }

    const newPost = {
      id: String(posts.length + 1),
      title: formData.title,
      city: formData.city,
      description: formData.description,
      image: formData.imageUrl || "https://via.placeholder.com/300x180.png?text=Community+Campaign",
      formLink: formData.formLink || "#",
      type: formData.type
    };

    setPosts([newPost, ...posts]);
    setFormData({ title: "", city: "", description: "", imageUrl: "", formLink: "", type: "Volunteer Drive" });
    setShowModal(false);
    Alert.alert("Success", "Your campaign has been posted to the community board!");
  };

  const handleShare = (title) => {
    Alert.alert("Shared", `"${title}" has been shared!`);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community Environmental Actions</Text>
        <Text style={styles.headerSubtitle}>Campaigns, clean-ups & awareness drives near you</Text>
      </View>

      {/* Disclaimer */}
      <View style={styles.disclaimerBox}>
        <Ionicons name="information-circle" size={16} color="#6366f1" />
        <Text style={styles.disclaimerText}> This is a community-driven board. Content is user-submitted.</Text>
      </View>

      {/* Community Posts */}
      <View style={styles.postsContainer}>
        {posts.map((post) => (
          <View key={post.id} style={styles.card}>
            {/* Poster Image */}
            <Image
              source={{ uri: post.image }}
              style={styles.posterImage}
            />

            {/* Content */}
            <View style={styles.cardContent}>
              <View style={styles.headerRow}>
                <Text style={styles.title}>{post.title}</Text>
              </View>

              {/* Type & City Pills */}
              <View style={styles.pillRow}>
                <View style={[styles.pill, styles.typePill]}>
                  <Text style={styles.pillText}>{post.type}</Text>
                </View>
                <View style={[styles.pill, styles.cityPill]}>
                  <Ionicons name="location" size={12} color={COLORS.primary} />
                  <Text style={styles.pillText}> {post.city}</Text>
                </View>
              </View>

              {/* Description */}
              <Text style={styles.description}>{post.description}</Text>

              {/* Action Buttons */}
              <View style={styles.buttonRow}>
                <Pressable style={styles.primaryBtn} onPress={() => handleShare(post.title)}>
                  <Ionicons name="share-social" size={16} color="#fff" />
                  <Text style={styles.btnText}> Share</Text>
                </Pressable>

                <Pressable style={styles.secondaryBtn}>
                  <Ionicons name="open-outline" size={16} color={COLORS.primary} />
                  <Text style={[styles.btnText, { color: COLORS.primary }]}> Join</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Add Campaign Floating Button */}
      <Pressable
        style={styles.floatingButton}
        onPress={() => setShowModal(true)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>

      {/* Add Campaign Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Campaign</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.formContainer}>
              <Text style={styles.label}>Campaign Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Weekend Cleanup Drive"
                value={formData.title}
                onChangeText={(text) => setFormData({ ...formData, title: text })}
              />

              <Text style={styles.label}>City</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Bangalore"
                value={formData.city}
                onChangeText={(text) => setFormData({ ...formData, city: text })}
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe the campaign..."
                multiline
                numberOfLines={4}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
              />

              <Text style={styles.label}>Poster Image URL (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="https://example.com/image.jpg"
                value={formData.imageUrl}
                onChangeText={(text) => setFormData({ ...formData, imageUrl: text })}
              />

              <Text style={styles.label}>Google Form / Link (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="https://forms.gle/..."
                value={formData.formLink}
                onChangeText={(text) => setFormData({ ...formData, formLink: text })}
              />

              <Text style={styles.label}>Campaign Type</Text>
              <View style={styles.typeButtonGroup}>
                {["Volunteer Drive", "Awareness Campaign", "Cleanup Drive"].map((type) => (
                  <Pressable
                    key={type}
                    style={[styles.typeButton, formData.type === type && styles.typeButtonActive]}
                    onPress={() => setFormData({ ...formData, type })}
                  >
                    <Text style={[styles.typeButtonText, formData.type === type && styles.typeButtonTextActive]}>
                      {type}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={styles.submitBtn}
                onPress={handleAddPost}
              >
                <Ionicons name="checkmark" size={20} color="#fff" />
                <Text style={styles.submitBtnText}> Post Campaign</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  header: { padding: SPACING.lg, paddingTop: SPACING.xl },
  headerTitle: { color: COLORS.textPrimary, ...TYPOGRAPHY.h1, marginBottom: 4 },
  headerSubtitle: { color: COLORS.textSecondary, ...TYPOGRAPHY.body },

  disclaimerBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary
  },
  disclaimerText: { color: COLORS.textSecondary, ...TYPOGRAPHY.caption, flex: 1 },

  postsContainer: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border
  },

  posterImage: { width: "100%", height: 180, backgroundColor: "#f0f0f0" },

  cardContent: { padding: SPACING.md },

  headerRow: { marginBottom: SPACING.sm },
  title: { color: COLORS.textPrimary, ...TYPOGRAPHY.h3, fontWeight: "700" },

  pillRow: { flexDirection: "row", gap: SPACING.xs, marginBottom: SPACING.sm, flexWrap: "wrap" },

  pill: { paddingHorizontal: SPACING.sm, paddingVertical: 4, borderRadius: 16, flexDirection: "row", alignItems: "center" },
  typePill: { backgroundColor: "rgba(99, 102, 241, 0.15)", borderWidth: 1, borderColor: COLORS.primary },
  cityPill: { backgroundColor: "rgba(16, 185, 129, 0.15)", borderWidth: 1, borderColor: "#10b981" },
  pillText: { ...TYPOGRAPHY.caption, color: COLORS.textPrimary, fontWeight: "600" },

  description: { color: COLORS.textSecondary, ...TYPOGRAPHY.body, lineHeight: 20, marginBottom: SPACING.md },

  buttonRow: { flexDirection: "row", gap: SPACING.sm },

  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 8
  },

  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 8
  },

  btnText: { color: "#fff", ...TYPOGRAPHY.body, fontWeight: "600" },

  floatingButton: {
    position: "absolute",
    bottom: SPACING.xl,
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5
  },

  modalContainer: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: COLORS.background, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "90%" },

  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalTitle: { color: COLORS.textPrimary, ...TYPOGRAPHY.h2, fontWeight: "700" },

  formContainer: { padding: SPACING.lg },

  label: { color: COLORS.textPrimary, ...TYPOGRAPHY.body, fontWeight: "600", marginBottom: SPACING.xs },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginBottom: SPACING.md, color: COLORS.textPrimary },
  textArea: { height: 100, textAlignVertical: "top" },

  typeButtonGroup: { flexDirection: "row", gap: SPACING.sm, marginBottom: SPACING.lg, flexWrap: "wrap" },
  typeButton: { flex: 1, minWidth: 100, borderWidth: 1.5, borderColor: COLORS.border, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  typeButtonActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeButtonText: { color: COLORS.textPrimary, ...TYPOGRAPHY.body, fontWeight: "600" },
  typeButtonTextActive: { color: "#fff" },

  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: COLORS.primary, paddingVertical: 12, borderRadius: 8 },
  submitBtnText: { color: "#fff", ...TYPOGRAPHY.body, fontWeight: "700" }
});

export default CommunityScreen;
