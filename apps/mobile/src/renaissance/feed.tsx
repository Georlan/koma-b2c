import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, AppState, FlatList, Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useFocusEffect } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { VideoView, useVideoPlayer } from 'expo-video';
import { DISCOVERY_CREATORS, discoveryFeed, type DiscoveryReel } from '@koma-b2c/domain/discovery-feed';
import { KOMI_EDITORIAL_TOKENS as inks } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaIcon, type KomaIconName } from '../components/KomaIcon';
import { usePrototype } from '../PrototypeContext';
import { catalog, sharePublic, useStudio } from './context';
import { Action, Copy, design, Mark } from './ui';
import { clips } from './media';

function Playback({ id, paused, audio, onEnd, onError }: {
  id: string; paused: boolean; audio: boolean; onEnd: () => void; onError: () => void;
}) {
  const player = useVideoPlayer(clips[id].video, instance => {
    instance.muted = !audio;
    instance.audioMixingMode = 'mixWithOthers';
    instance.keepScreenOnWhilePlaying = false;
    instance.staysActiveInBackground = false;
    instance.loop = false;
  });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const status = player.addListener('statusChange', event => {
      if (event.status === 'error') onError();
    });
    const ended = player.addListener('playToEnd', () => { player.currentTime = 0; onEnd(); });
    if (player.status === 'error') onError();
    return () => { status.remove(); ended.remove(); };
  }, [player, onError, onEnd]);
  useEffect(() => { player.muted = !audio; }, [player, audio]);
  useEffect(() => {
    if (paused) player.pause();
    else player.play();
  }, [paused, player]);
  return <>
    <VideoView testID="renaissance-player" style={StyleSheet.absoluteFill} nativeControls={false}
      player={player} allowsPictureInPicture={false} contentFit="cover" onFirstFrameRender={() => setReady(true)} />
    {!ready && <Poster id={id} />}
  </>;
}

function Poster({ id }: { id: string }) {
  return <Image accessible={false} source={clips[id].poster}
    style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" />;
}

const controls = {
  play: 'M7 4L20 12 7 20Z',
  pause: 'M8 5V19M16 5V19',
  muted: 'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10',
  sound: 'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q24 12 19 18',
  share: 'M12 15V3M7 8L12 3 17 8M5 12V20H19V12',
} as const;
function Glyph({ name, color }: { name: keyof typeof controls; color: string }) {
  return <Svg width={22} height={22} viewBox="0 0 24 24" accessible={false}>
    <Path d={controls[name]} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

function PlayButton({ label, onPress, icon, glyph }: {
  label: string; onPress: () => void; icon?: KomaIconName; glyph?: keyof typeof controls;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => [design.touch, design.line, { backgroundColor: inks.ink, paddingHorizontal: 11,
      paddingVertical: 6, borderRadius: 24, opacity: pressed ? .75 : 1 }]}>
    {icon ? <KomaIcon name={icon} size={20} color={inks.paper} /> : glyph ? <Glyph name={glyph} color={inks.paper} />
      : <Copy kind="label" color={inks.paper}>{label}</Copy>}
  </Pressable>;
}

function Clip({ reel, active, height, number, count, automatic, onMove }: {
  reel: DiscoveryReel; active: boolean; height?: number; number: number; count: number;
  automatic: boolean; onMove: (index: number) => void;
}) {
  const { p, prefs, push, commit, savePlace } = useStudio();
  const { savedIds } = usePrototype();
  const [manual, setManual] = useState<boolean>();
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(false);
  const onEnd = useCallback(() => setManual(false), []);
  const onError = useCallback(() => { setFailed(true); setManual(false); }, []);
  const playing = !failed && (manual ?? automatic);
  const enabled = active && !failed && (started || playing);
  useEffect(() => {
    if (!active || !automatic) { setManual(undefined); setStarted(false); }
  }, [active, automatic]);
  useEffect(() => { if (enabled) setStarted(true); }, [enabled]);
  const store = catalog.find(item => item.id === reel.restaurantId)!;
  const saved = savedIds.includes(store.id);
  const creator = DISCOVERY_CREATORS[reel.creatorId];
  return <View style={{ height, backgroundColor: p.page }}>
    <View style={{ flex: height ? 1 : undefined, height: height ? undefined : 320, backgroundColor: inks.ink, overflow: 'hidden' }}>
      {enabled ? <Playback id={reel.id} paused={!playing} audio={prefs.sound} onEnd={onEnd} onError={onError} /> : <Poster id={reel.id} />}
      <View style={[design.line, { padding: 10, justifyContent: 'space-between' }]}>
        <PlayButton glyph={failed ? undefined : playing ? 'pause' : 'play'} label={failed ? 'Tentar de novo' : playing ? 'Pausar' : 'Reproduzir'} onPress={() => {
          setFailed(false);
          setManual(!playing);
        }} />
        <PlayButton glyph={prefs.sound ? 'sound' : 'muted'} label={prefs.sound ? 'Silenciar' : 'Ativar som'} onPress={() => commit({ sound: !prefs.sound })} />
      </View>
      <View style={[design.line, { position: 'absolute', bottom: 10, left: 10, right: 10, flexWrap: 'wrap' }]}>
        {number > 1 && <PlayButton icon="back" label="Vídeo anterior" onPress={() => onMove(number - 2)} />}
        <View style={{ flex: 1 }}>
          <Copy kind="kicker" color={inks.paper} style={{ backgroundColor: inks.ink, borderRadius: 5, padding: 6, alignSelf: 'center' }}>
            Arte · {number}/{count}
          </Copy>
        </View>
        {number < count && <PlayButton icon="arrow" label="Próximo vídeo" onPress={() => onMove(number)} />}
      </View>
    </View>
    <View style={{ gap: 4, paddingHorizontal: 14, paddingVertical: 10 }}>
      <Copy kind="head">{reel.title}</Copy>
      <Copy kind="meta">{failed ? 'Vídeo indisponível. ' : ''}{reel.caption}</Copy>
      <View style={design.line}>
        <Pressable accessibilityRole="button" style={[design.touch, { alignItems: 'flex-start', flex: 1 }]}
          onPress={() => push({ type: 'creator', reel })}>
          <Copy kind="label" color={p.accentText}>{creator.name}</Copy>
          <Copy kind="meta">{store.city}</Copy>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Compartilhar" style={design.touch}
          onPress={() => sharePublic(reel.title + ' · ' + creator.name)}>
          <Glyph name="share" color={p.textPrimary} />
        </Pressable>
        <Mark label={saved ? 'Salvo' : 'Quero Provar'} icon="bookmark" selected={saved} onPress={() => savePlace(store.id)} />
      </View>
      <View style={design.line}>
        <Action label="Ver prato" primary icon="arrow" style={{ flex: 1 }} onPress={() => push({ type: 'dish', store, itemId: reel.itemId })} />
      </View>
    </View>
  </View>;
}

export function Feed({ followingOnly }: { followingOnly: boolean }) {
  const { panel, prefs, reelId, push, explore } = useStudio();
  const { city } = usePrototype();
  const { fontScale } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [reduced, setReduced] = useState(useReducedMotion());
  const [focused, setFocused] = useState(false);
  const list = useRef<FlatList<DiscoveryReel>>(null);
  const available = discoveryFeed(catalog, city, prefs.discovery.blocked).filter(reel => clips[reel.id]);
  const reels = followingOnly ? available.filter(reel => prefs.discovery.following.includes(reel.creatorId)) : available;
  const first = Math.max(0, reels.findIndex(reel => reel.id === reelId));
  const [index, setIndex] = useState(first);
  const current = Math.min(index, reels.length - 1);
  const compact = height < 440 || fontScale > 1.15;
  const automatic = !prefs.dataSaver && !reduced;
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  useEffect(() => {
    const app = AppState.addEventListener('change', next => setActive(next === 'active'));
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { app.remove(); motion.remove(); };
  }, []);
  useEffect(() => {
    setIndex(first);
    list.current?.scrollToIndex({ index: first, animated: false });
  }, [reelId, first, city, reels.map(reel => reel.id).join(',')]);

  function moveTo(index: number) {
    if (compact) setIndex(index);
    else list.current?.scrollToIndex({ index, animated: !reduced });
  }
  if (followingOnly && available.length && !reels.length) return <ScrollView contentContainerStyle={design.scroll}>
    <Copy kind="head">Sem vídeos de quem você segue</Copy>
    {[...new Map(available.map(reel => [reel.creatorId, reel])).values()].map(reel =>
      <Action key={reel.creatorId} label={DISCOVERY_CREATORS[reel.creatorId].name}
        onPress={() => push({ type: 'creator', reel })} />)}
  </ScrollView>;
  if (!reels.length) return <ScrollView contentContainerStyle={design.scroll}>
    <Copy kind="head">Nenhum vídeo disponível</Copy>
    <Action label="Rever bloqueios" onPress={() => push({ type: 'privacy' })} />
    <Action label="Abrir Guia" onPress={() => explore('Guia')} />
  </ScrollView>;
  const visible = active && focused && !panel;
  return <View testID="feed-viewport" style={{ flex: 1, width: '100%', maxWidth: 540, alignSelf: 'center' }}
    onLayout={event => setHeight(Math.floor(event.nativeEvent.layout.height))}>
    {height > 0 && (compact ?
      <ScrollView key={reels[current].id} contentContainerStyle={{ paddingBottom: 20 }}>
        <Clip reel={reels[current]} active={visible} number={current + 1} count={reels.length} automatic={automatic} onMove={moveTo} />
      </ScrollView> :
      <FlatList ref={list} key={height} data={reels} initialScrollIndex={current} keyExtractor={item => item.id}
        windowSize={3} initialNumToRender={1} maxToRenderPerBatch={2} showsVerticalScrollIndicator={false} pagingEnabled
        getItemLayout={(_, i) => ({ index: i, length: height, offset: height * i })}
        onScroll={event => setIndex(Math.max(0, Math.min(reels.length - 1, Math.round(event.nativeEvent.contentOffset.y / height))))}
        scrollEventThrottle={80}
        renderItem={({ item, index: i }) =>
          <Clip reel={item} active={visible && i === current} number={i + 1} count={reels.length}
            automatic={automatic} height={height} onMove={moveTo} />} />)}
  </View>;
}
