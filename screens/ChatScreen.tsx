import React, { useEffect, useState } from "react";
import {
  View, Text, TextInput, Button, FlatList, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, Image, TouchableOpacity, ActivityIndicator
} from "react-native";
import {
  auth,
  signOut,
  messagesCollection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "../firebase";
import AsyncStorage from '@react-native-async-storage/async-storage';
// Library ambil gambar
import { launchImageLibrary } from 'react-native-image-picker';

type MessageType = {
  id: string;
  text: string;
  imageUrl?: string;
  user: string;
  username?: string;
  createdAt: any;
};

export default function ChatScreen() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [sending, setSending] = useState(false); // Loading saat proses gambar
  const [username, setUsername] = useState("");

  const userEmail = auth.currentUser?.email || "User";

  useEffect(() => {
    // 0. LOAD USERNAME
    const loadUsername = async () => {
      try {
        const storedName = await AsyncStorage.getItem('userName');
        setUsername(storedName || userEmail);
      } catch (e) { 
        console.log("Gagal load username");
        setUsername(userEmail);
      }
    };
    loadUsername();

    // 1. LOAD CACHE (OFFLINE)
    const loadCachedMessages = async () => {
      try {
        const cached = await AsyncStorage.getItem('chat_history');
        if (cached) setMessages(JSON.parse(cached));
      } catch (e) { console.log("Gagal load cache"); }
    };
    loadCachedMessages();

    // 2. LISTENER FIRESTORE
    const q = query(messagesCollection, orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        let timeData = data.createdAt;
        
        // Fix Timestamp
        if (timeData && timeData.toMillis) timeData = timeData.toMillis();
        else if (!timeData) timeData = new Date().getTime();

        list.push({
          id: doc.id,
          text: data.text || "",
          imageUrl: data.imageUrl || null,
          user: data.user,
          username: data.username || data.user,
          createdAt: timeData,
        });
      });
      setMessages(list);
      AsyncStorage.setItem('chat_history', JSON.stringify(list));
    });

    return () => unsub();
  }, []);

  const handleLogout = () => {
    signOut(auth).catch(err => Alert.alert("Error", err.message));
  };

  // --- FUNGSI KIRIM PESAN ---
  const sendMessage = async (txt: string, imgBase64: string | null = null) => {
    if (!txt && !imgBase64) return;
    
    // Jika kirim gambar, set loading
    if (imgBase64) setSending(true);

    try {
      await addDoc(messagesCollection, {
        text: txt,
        imageUrl: imgBase64, // Simpan string gambar
        user: userEmail,
        username: username, // Simpan username
        createdAt: serverTimestamp(),
      });
      setMessage(""); // Kosongkan input teks
    } catch (error) {
      console.error("Gagal kirim:", error);
      Alert.alert("Gagal", "Gambar terlalu besar atau koneksi buruk.");
    } finally {
      setSending(false);
    }
  };

  // --- FUNGSI AMBIL GAMBAR ---
  const pickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.2,
      maxWidth: 500,
      maxHeight: 500,
      includeBase64: true, 
    });

    if (result.didCancel) return;

    if (result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      // Cek ukuran file
      if (asset.fileSize && asset.fileSize > 1000000) {
        Alert.alert("Error", "Ukuran gambar terlalu besar!");
        return;
      }

      if (asset.base64) {
        // Format string
        const imageString = `data:${asset.type};base64,${asset.base64}`;
        
        // kirim ke chat
        sendMessage("", imageString);
      }
    }
  };

  const renderItem = ({ item }: { item: MessageType }) => (
    <View style={[
        styles.msgBox,
        item.user === userEmail ? styles.myMsg : styles.otherMsg,
      ]}>
      <Text style={styles.sender}>{item.username || item.user}</Text>
      
      {/* TAMPILKAN GAMBAR JIKA ADA */}
      {item.imageUrl && (
        <Image 
            source={{ uri: item.imageUrl }} 
            style={{ width: 200, height: 200, borderRadius: 10, marginBottom: 5, backgroundColor: '#ddd' }} 
            resizeMode="cover"
        />
      )}

      {/* TAMPILKAN TEKS JIKA ADA */}
      {item.text ? <Text style={styles.text}>{item.text}</Text> : null}
      
      <Text style={styles.time}>
        {item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "..."}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container} keyboardVerticalOffset={90}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat</Text>
        <Button title="Logout" onPress={handleLogout} color="red" />
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />
      
      <View style={styles.inputRow}>
        {/* TOMBOL GAMBAR */}
        <TouchableOpacity onPress={pickImage} disabled={sending} style={styles.imgBtn}>
             <Text style={{fontSize: 24}}>📷</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />

        {sending ? (
            <ActivityIndicator size="small" color="blue" />
        ) : (
            <Button title="Kirim" onPress={() => sendMessage(message)} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: '#eee' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  msgBox: { padding: 10, marginVertical: 6, borderRadius: 8, maxWidth: "80%" },
  myMsg: { backgroundColor: "#d1f0ff", alignSelf: "flex-end" },
  otherMsg: { backgroundColor: "#f0f0f0", alignSelf: "flex-start" },
  sender: { fontWeight: "bold", fontSize: 10, color: '#555', marginBottom: 2 },
  text: { fontSize: 16, color: '#000' },
  time: { fontSize: 10, color: '#888', alignSelf: 'flex-end', marginTop: 5 },
  inputRow: { flexDirection: "row", padding: 10, borderTopWidth: 1, borderColor: "#ccc", backgroundColor: '#f9f9f9', alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, marginRight: 10, backgroundColor: '#fff' },
  imgBtn: { marginRight: 10, padding: 5 }
});