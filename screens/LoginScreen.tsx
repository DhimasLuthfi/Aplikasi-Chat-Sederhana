import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { auth, signInWithEmailAndPassword } from "../firebase";
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  // Fungsi Login
  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Error", "Isi email dan password!");
    if (!username) return Alert.alert("Error", "Isi username untuk ditampilkan di chat!");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Simpan username ke AsyncStorage
      await AsyncStorage.setItem('userName', username);
      // Sukses: App.tsx akan otomatis memindahkan ke Chat
    } catch (error: any) {
      Alert.alert("Login Gagal", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat App Login</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Username (untuk ditampilkan)"
        value={username}
        onChangeText={setUsername}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {loading ? (
        <ActivityIndicator size="large" color="blue" />
      ) : (
        <View style={styles.btnContainer}>
          <Button title="Login" onPress={handleLogin} />
          <View style={{height: 10}} />
          <Button title="Daftar Akun Baru" onPress={() => navigation.navigate("Register")} color="gray" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 26, textAlign: "center", marginBottom: 30, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8, marginBottom: 15, fontSize: 16 },
  btnContainer: { marginTop: 10 }
});