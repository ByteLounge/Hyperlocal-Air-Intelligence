import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, TextInput, Alert, CheckBox } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAQStore } from "../state/useAQStore";
import { RISK_COLORS, riskFromPM25 } from "../ui/aqiUX";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const ActionScreen = () => {
  const { prediction, sources } = useAQStore();
  const pm25 = prediction?.prediction?.pm25 ?? 0;
  const overallRisk = useMemo(() => riskFromPM25(pm25), [pm25]);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    city: "Goa",
    locality: "",
    issueType: "High AQI",
    message: "",
    authorities: {
      municipal: true,
      pollutionBoard: false,
      collector: false
    }
  });

  const dominant = sources?.dominant?.label || "mixed";

  const getRiskColor = () => {
    if (overallRisk === "GOOD") return RISK_COLORS.GOOD;
    if (overallRisk === "MODERATE") return RISK_COLORS.MODERATE;
    return RISK_COLORS.VERY_HIGH;
  };

  const getRiskLevel = () => {
    if (overallRisk === "GOOD") return "Low";
    if (overallRisk === "MODERATE") return "Moderate";
    return "High";
  };

  const handleSubmit = () => {
    if (!formData.locality.trim()) {
      Alert.alert("Missing Info", "Please enter your area/locality.");
      return;
    }

    const selectedAuthorities = Object.keys(formData.authorities)
      .filter((key) => formData.authorities[key])
      .map((key) => {
        if (key === "municipal") return "Municipal Corporation";
        if (key === "pollutionBoard") return "Pollution Control Board";
        return "District Collector Office";
      });

    if (selectedAuthorities.length === 0) {
      Alert.alert("Select Authority", "Please select at least one authority to contact.");
      return;
    }

    Alert.alert(
      "Concern Recorded",
      `Your report has been recorded and will be forwarded to:\n\n${selectedAuthorities.join("\n")}\n\nThank you for being a responsible citizen!`
    );

    setFormData({
      city: "Goa",
      locality: "",
      issueType: "High AQI",
      message: "",
      authorities: { municipal: true, pollutionBoard: false, collector: false }
    });
    setShowForm(false);
  };

  const issueSuggestions = {
    "High AQI": "Air quality in my area has been consistently high and is affecting daily life. Kindly take necessary action.",
    "Waste burning": "I have noticed open waste burning in my area, which is significantly degrading air quality. Please intervene.",
    "Heavy traffic pollution": "Traffic congestion and vehicle emissions are causing poor air quality. Better traffic management needed.",
    "Construction dust": "Construction activities in my area are generating excessive dust pollution. Please ensure dust control measures."
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Report Poor Air Quality</Text>
        <Text style={styles.headerSubtitle}>Let local authorities know when air quality becomes harmful</Text>
      </View>

      {/* Current AQI Status Card */}
      <View style={[styles.statusCard, { backgroundColor: `${getRiskColor()}20`, borderColor: getRiskColor() }]}>
        <View style={styles.statusRow}>
          <View style={styles.statusInfo}>
            <Text style={styles.statusLabel}>Current Air Quality</Text>
            <Text style={[styles.statusValue, { color: getRiskColor() }]}>
              {getRiskLevel()}
            </Text>
          </View>
          <View style={[styles.statusIcon, { backgroundColor: `${getRiskColor()}30` }]}>
            <Ionicons
              name={
                getRiskLevel() === "Low"
                  ? "happy-outline"
                  : getRiskLevel() === "Moderate"
                  ? "warning-outline"
                  : "alert-circle"
              }
              size={32}
              color={getRiskColor()}
            />
          </View>
        </View>

        <View style={styles.statusDetails}>
          <View style={styles.detailItem}>
            <Ionicons name="location" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}> Goa</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="flame" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}> {dominant === "mixed" ? "Mixed causes" : dominant}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="alert" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}> May affect sensitive groups</Text>
          </View>
        </View>
      </View>

      {/* Action Recommendations */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>What You Can Do</Text>
        <Text style={styles.recommendation}>
          {getRiskLevel() === "Low"
            ? "✅ Air quality is good. Continue normal activities and encourage others to reduce pollution."
            : getRiskLevel() === "Moderate"
            ? "⚠️ Avoid prolonged outdoor activities. Wear masks if going outside. Report concerns to authorities."
            : "🚨 Minimize outdoor exposure. Wear N95 masks. Report this issue immediately to local authorities."}
        </Text>
      </View>

      {/* Disclaimer */}
      <View style={styles.disclaimerBox}>
        <Ionicons name="information-circle" size={16} color="#6366f1" />
        <Text style={styles.disclaimerText}> This is a citizen-initiated awareness feature.</Text>
      </View>

      {/* Report Button */}
      <View style={styles.buttonContainer}>
        <Pressable
          style={styles.reportBtn}
          onPress={() => setShowForm(true)}
        >
          <Ionicons name="send" size={20} color="#fff" />
          <Text style={styles.reportBtnText}> Report to Authorities</Text>
        </Pressable>
      </View>

      {/* Report Form Modal */}
      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report Poor Air Quality</Text>
              <Pressable onPress={() => setShowForm(false)}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.formContainer}>
              {/* City */}
              <Text style={styles.label}>City</Text>
              <View style={styles.input}>
                <Text style={{ color: COLORS.textPrimary }}>Goa</Text>
              </View>

              {/* Locality */}
              <Text style={styles.label}>Area / Locality</Text>
              <TextInput
                style={[styles.input, styles.editableInput]}
                placeholder="e.g., Panjim, South Goa"
                placeholderTextColor={COLORS.textMuted}
                value={formData.locality}
                onChangeText={(text) => setFormData({ ...formData, locality: text })}
              />

              {/* Issue Type */}
              <Text style={styles.label}>Issue Type</Text>
              <View style={styles.buttonGroup}>
                {Object.keys(issueSuggestions).map((type) => (
                  <Pressable
                    key={type}
                    style={[styles.typeBtn, formData.issueType === type && styles.typeBtnActive]}
                    onPress={() => setFormData({ ...formData, issueType: type, message: issueSuggestions[type] })}
                  >
                    <Text style={[styles.typeBtnText, formData.issueType === type && styles.typeBtnTextActive]}>
                      {type}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Message */}
              <Text style={styles.label}>Your Message</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe the issue..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                numberOfLines={4}
                value={formData.message}
                onChangeText={(text) => setFormData({ ...formData, message: text })}
              />

              {/* Authorities */}
              <Text style={styles.label}>Send Report To</Text>
              <View style={styles.checkboxGroup}>
                <View style={styles.checkboxItem}>
                  <CheckBox
                    value={formData.authorities.municipal}
                    onValueChange={(val) =>
                      setFormData({
                        ...formData,
                        authorities: { ...formData.authorities, municipal: val }
                      })
                    }
                    tintColors={{ true: COLORS.primary, false: COLORS.textMuted }}
                  />
                  <Text style={styles.checkboxLabel}>Municipal Corporation</Text>
                </View>

                <View style={styles.checkboxItem}>
                  <CheckBox
                    value={formData.authorities.pollutionBoard}
                    onValueChange={(val) =>
                      setFormData({
                        ...formData,
                        authorities: { ...formData.authorities, pollutionBoard: val }
                      })
                    }
                    tintColors={{ true: COLORS.primary, false: COLORS.textMuted }}
                  />
                  <Text style={styles.checkboxLabel}>Pollution Control Board</Text>
                </View>

                <View style={styles.checkboxItem}>
                  <CheckBox
                    value={formData.authorities.collector}
                    onValueChange={(val) =>
                      setFormData({
                        ...formData,
                        authorities: { ...formData.authorities, collector: val }
                      })
                    }
                    tintColors={{ true: COLORS.primary, false: COLORS.textMuted }}
                  />
                  <Text style={styles.checkboxLabel}>District Collector Office</Text>
                </View>
              </View>

              {/* Submit Button */}
              <Pressable style={styles.submitBtn} onPress={handleSubmit}>
                <Ionicons name="send" size={18} color="#fff" />
                <Text style={styles.submitBtnText}> Submit Report</Text>
              </Pressable>

              <Text style={styles.formDisclaimer}>
                Your report will be recorded. Actual submissions are mocked for demonstration purposes.
              </Text>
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

  statusCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderRadius: 12,
    borderWidth: 2,
    padding: SPACING.md
  },

  statusRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: SPACING.md },
  statusInfo: { flex: 1 },
  statusLabel: { color: COLORS.textSecondary, ...TYPOGRAPHY.caption, marginBottom: 4 },
  statusValue: { ...TYPOGRAPHY.h1, fontWeight: "700" },

  statusIcon: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },

  statusDetails: { gap: SPACING.sm },
  detailItem: { flexDirection: "row", alignItems: "center" },
  detailText: { color: COLORS.textSecondary, ...TYPOGRAPHY.body },

  card: { marginHorizontal: SPACING.lg, marginBottom: SPACING.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md },
  cardTitle: { color: COLORS.textPrimary, ...TYPOGRAPHY.h3, marginBottom: SPACING.sm, fontWeight: "700" },
  recommendation: { color: COLORS.textPrimary, ...TYPOGRAPHY.body, lineHeight: 22 },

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

  buttonContainer: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.xl },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 10
  },
  reportBtnText: { color: "#fff", ...TYPOGRAPHY.body, fontWeight: "700", marginLeft: 8 },

  modalContainer: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: COLORS.background, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "90%" },

  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalTitle: { color: COLORS.textPrimary, ...TYPOGRAPHY.h2, fontWeight: "700" },

  formContainer: { padding: SPACING.lg },

  label: { color: COLORS.textPrimary, ...TYPOGRAPHY.body, fontWeight: "600", marginBottom: SPACING.xs },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginBottom: SPACING.md, color: COLORS.textPrimary },
  editableInput: { color: COLORS.textPrimary },
  textArea: { height: 100, textAlignVertical: "top" },

  buttonGroup: { flexDirection: "row", gap: SPACING.sm, marginBottom: SPACING.lg, flexWrap: "wrap" },
  typeBtn: { flex: 1, minWidth: 90, borderWidth: 1.5, borderColor: COLORS.border, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, alignItems: "center" },
  typeBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeBtnText: { color: COLORS.textPrimary, ...TYPOGRAPHY.caption, fontWeight: "600" },
  typeBtnTextActive: { color: "#fff" },

  checkboxGroup: { marginBottom: SPACING.lg },
  checkboxItem: { flexDirection: "row", alignItems: "center", marginBottom: SPACING.md },
  checkboxLabel: { color: COLORS.textPrimary, ...TYPOGRAPHY.body, marginLeft: SPACING.sm, flex: 1 },

  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: COLORS.primary, paddingVertical: 12, borderRadius: 8, marginBottom: SPACING.md },
  submitBtnText: { color: "#fff", ...TYPOGRAPHY.body, fontWeight: "700", marginLeft: 8 },

  formDisclaimer: { color: COLORS.textMuted, ...TYPOGRAPHY.caption, textAlign: "center" }
});

export default ActionScreen;
