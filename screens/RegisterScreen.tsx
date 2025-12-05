// ChatApp/screens/RegisterScreen.tsx

import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { auth } from "../firebase"; 
import { createUserWithEmailAndPassword } from "firebase/auth"; // Import fungsi baru
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState(''); // Nama pengguna untuk ditampilkan di chat

    const handleRegister = async () => {
        if (!email || !password || !name) {
            Alert.alert("Error", "Semua kolom harus diisi.");
            return;
        }

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            // SIMPAN NAMA PENGGUNA DI ASYNC STORAGE
            await AsyncStorage.setItem('userName', name); 
            // Lanjutkan alur (App.tsx akan mengambil alih navigasi)

        } catch (error) {
            console.error("Registration Error:", error);
            // Menampilkan error ke user
            Alert.alert("Pendaftaran Gagal", (error as any).message);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Daftar Akun Baru</Text>
            <TextInput
                style={styles.input}
                placeholder="Nama Pengguna"
                value={name}
                onChangeText={setName}
            />
            <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
            <Button title="Daftar & Masuk" onPress={handleRegister} />
            <Button 
                title="Sudah Punya Akun? Login" 
                onPress={() => navigation.navigate("Login")} 
                color="gray"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", padding: 20 },
    title: { fontSize: 26, textAlign: "center", marginBottom: 20 },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 10 },
});