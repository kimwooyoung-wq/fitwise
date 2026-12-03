import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Link } from 'expo-router';

const pieces = [
  { name: '에스프레소 코튼 티', photo: require('../../assets/tee.jpg') },
  { name: '아이보리 니트 폴로', photo: require('../../assets/shirts.jpg') },
  { name: '체스트넛 코듀로이 재킷', photo: require('../../assets/rail.jpg') },
];

export default function Atelier() {
  const [saved, setSaved] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const toggle = (name: string) => setSaved(old => old.includes(name) ? old.filter(x => x !== name) : [...old, name]);
  return <SafeAreaView style={s.page}>
    <StatusBar style="dark" />
    <View style={s.bar}><Text style={s.brand}>FITWISE</Text>
      <Pressable style={s.icon} accessibilityRole="button" accessibilityLabel="보유 아이템 보기" accessibilityState={{selected:showSaved}} onPress={()=>setShowSaved(!showSaved)}>
        <View style={s.hook}/><View style={s.left}/><View style={s.right}/><View style={s.base}/>
      </Pressable>
    </View>
    <ScrollView contentContainerStyle={s.content}>
      {!showSaved && <Image source={require('../../assets/hero.jpg')} style={s.hero} accessibilityLabel="햇살이 비치는 행거"/>}
      <Text style={s.heading}>{showSaved ? '보유 아이템' : '에센셜 컬렉션'}</Text>
      {showSaved && !saved.length && <Text>컬렉션에서 가지고 있는 옷을 표시해 주세요.</Text>}
      {pieces.filter(p=>!showSaved || saved.includes(p.name)).map(p=><View key={p.name} style={s.row}>
        <Image source={p.photo} style={s.photo}/><View style={s.info}><Text style={s.name}>{p.name}</Text><Text>AI 제작 가상 의류</Text>
        <Pressable accessibilityRole="button" accessibilityState={{selected:saved.includes(p.name)}} onPress={()=>toggle(p.name)} style={s.button}><Text>{saved.includes(p.name)?'보유 중 · 해제':'보유 표시'}</Text></Pressable></View>
      </View>)}
    </ScrollView>
    <View style={s.bar}><Pressable style={s.button} onPress={()=>setShowSaved(false)}><Text>컬렉션</Text></Pressable><Link href="/search" style={s.button}>구매 조건 검색</Link></View>
  </SafeAreaView>;
}
const line={position:'absolute' as const,height:2,backgroundColor:'#503929'};
const s=StyleSheet.create({
page:{flex:1,backgroundColor:'#F7F3ED'},bar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:20,paddingVertical:6},brand:{fontSize:28,fontWeight:'800',color:'#392B23'},icon:{width:48,height:48},hook:{position:'absolute',left:21,top:9,width:7,height:10,borderWidth:2,borderColor:'#503929',borderRadius:5},left:{...line,left:9,top:23,width:17,transform:[{rotate:'-29deg'}]},right:{...line,left:23,top:23,width:17,transform:[{rotate:'29deg'}]},base:{...line,left:9,top:28,width:31},content:{padding:18,gap:16},hero:{width:'100%',height:190,borderRadius:12},heading:{fontSize:24,fontWeight:'700',color:'#392B23'},row:{flexDirection:'row',gap:16,alignItems:'center',backgroundColor:'#FFFDF9',padding:12,borderRadius:12},photo:{width:98,height:128,borderRadius:6},info:{flex:1,gap:6},name:{fontSize:17,fontWeight:'600'},button:{minHeight:44,padding:12,backgroundColor:'#EADFD2',borderRadius:8,overflow:'hidden'}
});
