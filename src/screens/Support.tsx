import { useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import { ScrollView } from "react-native-gesture-handler"
import { SafeAreaView } from "react-native-safe-area-context"
import TextInput from "../components/TextInput"
import { useSupportEmail } from "../hooks/useSupportEmail"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { BaseContainer } from "../components/BaseContainer"

export const Support = () => {
  const [body, setBody] = useState("")
  const [subject, setSubject] = useState("")
  const { openSupportEmail } = useSupportEmail()

  const onSubmit = () => {
    openSupportEmail(subject, body)
  }

  return (
    <View>
      <ScrollView style={styles.container}>
        <BaseContainer style={styles.baseContainer}>
          <Text style={styles.paragraph}>Got a problem or a question?</Text>
          <Text style={styles.paragraph}>
            Use the form below to get in touch.
          </Text>
          <View style={styles.form}>
            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput value={subject} setValue={setSubject} />
            <Text style={styles.inputLabel}>Your enquiry</Text>
            <TextInput
              multiline
              value={body}
              setValue={setBody}
              onSubmitEditing={onSubmit}
              returnKeyType="send"
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
          <SafeAreaView edges={["bottom"]} style={styles.footerSafeArea}>
            <Button onPress={onSubmit}>Send</Button>
          </SafeAreaView>
        </BaseContainer>
      </ScrollView>
    </View>
  )
}

export default Support

const styles = StyleSheet.create({
  baseContainer: {},
  container: {
    backgroundColor: COLORS.gray[100],
    flexGrow: 1,
    paddingBottom: 60,
    paddingTop: SIZES["2xl"],
  },
  footerSafeArea: {
    backgroundColor: COLORS.gray[100],
    paddingBottom: SIZES["4xl"],
  },
  form: {
    flex: 1,
    marginTop: SIZES.xl,
  },
  inputLabel: {
    ...FONTS.md,
    color: COLORS.black,
    fontWeight: FONTWEIGHTS.normal,
  },
  paragraph: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.sm,
    textAlign: "center",
  },
})
