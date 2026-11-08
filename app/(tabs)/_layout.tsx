import { Tabs } from "expo-router";
export default function TabLayout() { return <Tabs screenOptions={{ headerShown: false }}><Tabs.Screen name="home" options={{ title: "Ana Sayfa" }} /><Tabs.Screen name="quran" options={{ title: "Kur’an" }} /><Tabs.Screen name="tracker" options={{ title: "Takip" }} /><Tabs.Screen name="profile" options={{ title: "Profil" }} /></Tabs>; }
