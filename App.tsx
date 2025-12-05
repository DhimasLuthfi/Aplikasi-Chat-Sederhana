// // ChatApp/App.tsx

// import React, { useEffect, useState } from "react";
// // Import AsyncStorage
// import AsyncStorage from "@react-native-async-storage/async-storage"; 
// import { NavigationContainer } from "@react-navigation/native";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import LoginScreen from "./screens/LoginScreen";
// import ChatScreen from "./screens/ChatScreen";
// import RegisterScreen from "./screens/RegisterScreen";
// import { auth, onAuthStateChanged } from "./firebase";
// import { User } from "firebase/auth";
// import { ActivityIndicator, View } from "react-native"; // Tambahkan indicator/View

// // Definisikan tipe rute navigasi
// export type RootStackParamList = {
//  Login: undefined;
//  Register: undefined;
//  Chat: { name: string };
// };

// const Stack = createNativeStackNavigator<RootStackParamList>();

// export default function App() {
//     const [user, setUser] = useState<User | null>(null);
//     const [initializing, setInitializing] = useState(true);
//     // State baru untuk menyimpan display name
//     const [userName, setUserName] = useState<string | null>(null); 

//     useEffect(() => {
//         const unsub = onAuthStateChanged(auth, async (u) => {
//             setUser(u);
            
//             if (u) {
//                 // Jika user berhasil login, ambil display name dari local storage
//                 const storedName = await AsyncStorage.getItem('userName');
//                 setUserName(storedName);
//             } else {
//                 setUserName(null);
//             }
            
//             if (initializing) {
//                 setInitializing(false);
//             }
//         });

//         return () => unsub();
//     }, []);

//     // Tampilkan loading screen saat pengecekan Auth/AsyncStorage berlangsung
//     if (initializing) {
//         return (
//             <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//                 <ActivityIndicator size="large" />
//             </View>
//         );
//     } 

//     // --- LOGIKA NAVIGASI DENGAN DISPLAY NAME ---
//     return (
//         <NavigationContainer>
//             <Stack.Navigator screenOptions={{ headerShown: false }}>
//                 {user && userName ? (
//                     // User sudah login DAN nama pengguna ditemukan, langsung ke Chat
//                     <Stack.Screen 
//                         name="Chat" 
//                         component={ChatScreen} 
//                         initialParams={{ name: userName }} // Gunakan userName dari AsyncStorage
//                     />
//                 ) : (
//                     // User belum login (atau nama pengguna hilang), arahkan ke Auth
//                     <Stack.Group>
//                         <Stack.Screen name="Login" component={LoginScreen} />
//                         <Stack.Screen name="Register" component={RegisterScreen} />
//                     </Stack.Group>
//                 )}
//             </Stack.Navigator>
//         </NavigationContainer>
//     );
// }

import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import ChatScreen from "./screens/ChatScreen";
import { ActivityIndicator, View, Text } from "react-native";

// 1. IMPORT DARI SDK LANGSUNG (LEBIH AMAN)
import { onAuthStateChanged, User } from "firebase/auth";

// 2. IMPORT AUTH DARI FILE LOKAL
import { auth } from "./firebase"; 

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Chat: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    // DEBUG: Cek apakah auth berhasil dimuat
    console.log("Status Auth:", auth); 

    if (!auth) {
      console.error("🔥 FATAL: Objek 'auth' bernilai undefined. Cek firebase.ts!");
      setErrorMsg("Gagal memuat konfigurasi Auth. Coba restart aplikasi.");
      setLoading(false);
      return;
    }

    // Cek status login secara realtime
    const unsub = onAuthStateChanged(auth, (u) => {
      console.log("User User:", u ? u.email : "Belum Login");
      setUser(u);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  if (loading) {
    return (
      <View style={{flex:1, justifyContent:'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="blue" />
        <Text style={{marginTop: 10}}>Memuat Data...</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={{flex:1, justifyContent:'center', alignItems: 'center', padding: 20}}>
        <Text style={{color: 'red', textAlign: 'center', fontSize: 16}}>{errorMsg}</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Chat" component={ChatScreen} />
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}