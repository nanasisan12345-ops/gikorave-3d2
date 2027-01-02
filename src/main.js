import { display, beachAudience } from './fireworks.js'
import { burst } from './almanac.js'
import { reef } from './reef.js'
import {shopPlay} from './shop-play.js'
import { gameHall } from './arcade-front.js'
import { southStreet } from './south-street.js'
import { livelyFronts } from './lively.js'
import { fishing } from './fishing.js'
import { hearth } from './hearth.js'
import { stargazing } from './star-gazing.js'
import { serve } from './orders.js'
import { beachcomb } from './beachcomb.js'
import { seaBook } from './sea-book.js'
import { craftRoom } from './craft-room.js'
import { benchRoom } from './crafts.js'
import { studioOrders } from './studio-orders.js'
import { tackleStand } from './tackle-stand.js'
import { hotel } from './hotel.js'
import { outlook } from './hotel-window.js'
import { arrivals as intoHotel } from './hotel-hall.js'
import { areaOf as hotelArea, exits as hotelExits, fromRoom } from './hotel-ground-plan.js'
import { basin, facing as outOfHotel, floor as hotelFloor, inPool, poolExits, poolPoint, poolRoute, poolside, toTown as fromHotel } from './hotel-plan.js'
import { bikeRacks } from './bicycle-model.js'
import { cycling } from './bicycle.js'
import { newYear } from './new-year.js'
import { buyers } from './market.js'
import { arcade } from './arcade-ui.js'
import { cardTables } from './cards-game.js'
import { cctv } from './cctv.js'
import { hackGame } from './hack-game.js'
import { retroGame } from './retro-game.js'
import { hideout as secretDen } from './hideout.js'
import { facesBy } from './favor-book.js'
import { karaokeRoom } from './karaoke-room.js'
import { karaokeHouse } from './karaoke-front.js'
import { busStop, busLines } from './busstop.js'
import { stadium } from './stadium.js'
import { start as startLine, finish as finishLine, laneAt } from './stadium-plan.js'
import { hurdleRun } from './hurdle-run.js'
import { clapButton } from './karaoke-beat.js'
import { djRoom } from './dj-room.js'
import { djGame } from './dj-game.js'
import { dress } from './money.js'
import { handover } from './money-view.js'
import { left as worksLeft, words as thanksFor } from './earnings.js'
import { bankLine } from './bank.js'
import { banking } from './banking.js'
import { handPoi } from './hand-poi.js'
import { newcomer, purse, arrived } from './wallet.js'
import { secrets } from './secrets.js'
import { rummage } from './rummage.js'
import {avatarIndex} from './characters.js'
import {beach,beachMenu,counter} from './beach.js'
import { murk } from './sea-light.js'
import { bedAt, riseAt } from './reef-plan.js'
import { atIslandShore, landings, lagoon, swimPoint, swimY, embark, waveGap, ride, strandAt, waterAt, depthAt } from './swimming.js'
import { upper, lower, stepY, ascentView, descentView, stairTarget, landing, length as stairLength } from './metro.js'
import { northStreet } from './north.js'
import { balconyLevel,glimpse,hitBalcony } from './balcony.js'
import { stairLevel,indoorLevel,stationGate,stationLength,hitFlight,hitDais,hitTiers } from './station-steps.js'
import { cinema } from './cinema.js'
import { cinemaHall } from './cinema-hall.js'
import { filmTable } from './cinema-table.js'
import { theatre, plans as filmRooms } from './cinema-rooms.js'
import { studio as filmStudio } from './manners.js'
import { roomSound } from './cinema-sound.js'
import { clock as filmClock } from './cinema-films.js'
import { fetchRoom, keeperRoom } from './keeper-room.js'
import { keepPanel, keepTitle } from './keep-panel.js'
import { keepEye, postOf } from './keep-eye.js'
import { areaOf } from './chat-area.js'
import { out } from './keep.js'
import { rooms, streetExit, wings, unlisted, cinemaFirst, isCinema, hotelRoom, isStay } from './room-list.js'
import { alleyRoom } from './bowling-room.js'
import { memoryRoom, metroGate } from './memory-rooms.js'
import { merchant } from './merchant.js'
import { shops, shopKey } from './shop-signs.js'
import { trackFor } from './piano-pieces.js'
import { piano, pianos, isPiano, pianoNear, gate, wheel } from './attractions.js'
import { streetPiano } from './street-piano.js'
import { seasideVisit } from './seaside-visit.js'
import { atPier, pierRecital, seatsOfPier } from './recital.js'
import { createLie, createOrbit, createSight } from './camera.js'
import { bikesLeft } from './bikes-left.js'
import { headcount } from './headcount.js'
import { language, setLanguage, source, startLanguage } from './language.js'
import { updatesHtml, withNews } from './updates.js'
import { freshNews, newsKept } from './news-feed.js'
import { bulletin } from './bulletin.js'
import { atHand } from './at-hand.js'
import { createSteering } from './steering.js'
import { createFingers, stickOnScreen } from './touch.js'
import { keptName } from './kept-name.js'
import { createEyes, lensOf, throughEyes } from './first-person.js'
import { createFixed, stands } from './fixed-view.js'
import { cutNear } from './art.js'
import { pickSleeve } from './sleeves.js'
import { station } from './station.js'
import { localClimate } from './weather.js'
import { tokyo } from './tokyo.js'
import { weatherFeed } from './weather-feed.js'
import { viewSettings } from './visibility.js'
import { mountTabs, settingsHtml } from './settings-tabs.js'
import { showPrizes } from './prize-list.js'
import { weatherTypes, seasons, japanCalendar } from './climate.js'
import { japanTime, strikes, DayCycle, periods } from './daycycle.js'
import { nearbySeat, occupied, sitDown, stepSeat } from './seating.js'
import { pickSeat, seatRoute, walksUp } from './seat-click.js'
import { aiPanel } from './ai/panel.js'
import { createLife, resumePatrol, visitPoint } from './ai/life.js'
import { profiles, visits } from './ai/neighbors.js'
import { room, category } from './inside.js'
import { T, Kit, half } from './art.js'
import { putAway, rest } from './lean.js'
import { pictureQuality } from './quality.js'
import { forget } from './rich.js'
import { placeName } from './shrine-plan.js'
import { riseFor, standIn } from './show-view.js'
import { shrineQuarter } from './shrine.js'
import { shrineVisit } from './shrine-visit.js'
import { festivalVisit } from './matsuri-play.js'
import { stallStaff } from './matsuri-staff.js'
import { shopStaff } from './shop-staff.js'
import { regular } from './regular.js'
import { monachat } from './monachat.js'
import { dayOf } from './market.js'
import { places, destinations, destinationOf, harbor, island, Ground, roomAt, height, levelAt, atLighthouseDoor, floorOf, inTunnel, isUnder, tunnel } from './town.js'
import { panorama } from './gallery.js'
import { passengers } from './passengers.js'
import { atmosphere } from './sky.js'
import { town } from './plaza.js'
import { boardView } from './board-view.js'
import { matchUI } from './match-ui.js'
import { shogiUI } from './shogi-ui.js'
import { wallModels, noticeBoard } from './notice-board.js'
import { keeperDesk } from './keeper-desk.js'
import { coast } from './coast.js'
import { upperStreet, stalls } from './harborland.js'
import { club, moves, toggleDance } from './dance.js'
import { hillLevel, clubLevel, approach } from './audibility.js'
import { clubMural } from './club-mural.js'
import { keen } from './night-light.js'
import { HillRadio } from './radio.js'
import { Jukebox, jukeboxMenu } from './jukebox.js'
import { closeUp } from './jukebox-machine.js'
import { barDrinks } from './bar-drinks.js'
import { tipsyView } from './tipsy-view.js'
import { barRoof } from './bar-roof.js'
import { landing as roofTop, onDeck } from './bar-roof-plan.js'
import { Music, tracks } from './music.js'
import { VenueSync } from './venue-sync.js'
import { playbackHint } from './playback-hint.js'
import { createGreetings } from './nearby.js'
import { gestureMenu, gestures, perform } from './gestures.js'
import { streetCats, outings } from './outings.js'
import { streetView } from './street-view.js'
import { streetMenu } from './street-menu.js'
import { seasonalWalk } from './season-walk.js'
import { audience } from './audience.js'
import { drawFigure, makeVisual } from './avatar.js'
import { showNames, signBounds } from './nameplates.js'
import { venue } from './live-rooms.js'
import { avatarPicker } from './picker.js'
import { lookOf, robeChoice } from './keeper-look.js'
import { outfits } from './outfit.js'
import { closet } from './closet.js'
import { photoMode } from './photo.js'
import { comparison, studyListener, studyOrigin } from './studies.js'
import { actor, advanceResidents, npcs, tickNPC, stride, clerk, visitor, indoorAvatar } from './actors.js'
import { townChat } from './town-chat.js'
import { localChat } from './chat.js'
import { icon } from './icons.js'
const $ = (id) => document.getElementById(id)
const canvas = $('world'),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.06, 310)
let renderer
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
} catch (e) {
  $('error').hidden = false
  throw e
}
renderer.shadowMap.enabled = true
filmStudio.renderer = renderer
filmStudio.small = matchMedia('(pointer: coarse)').matches
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
const picture = pictureQuality(() => { resize(); sky.shadows(picture.shadow) }, () => toast('動きが重いときは、設定の「画面」で画質を下げられます'))
function resize() {
  renderer.setPixelRatio(Math.min(picture.ratio, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)
const outside = new T.Group(),
  world = new Ground(),
  kit = new Kit(outside),
  sky = atmosphere(scene, kit, embeddedWaterfront.skyline)
scene.add(outside)
sky.shadows(picture.shadow)
let ground = world,
  inside = null,
  entrance = null,
  nearest = null
const interiors = new Map()
// Lit windows, signs and lamps far away shine through the haze of the night.
keen(kit.unlit, .62)
const core = town(kit, ground, outside),
  board = boardView(kit, embeddedBoard, embeddedDisc),
  shore = coast(kit, ground, outside, embeddedViewer, embeddedWaterfront),
  floors = [...core.floors, ...shore.floors],
  danceFloor = club(kit, ground, outside, embeddedSpeaker),
  mural = clubMural(outside)
// Append after the warehouses so previous door ids remain stable.
const cart = {x:-15.12,z:-21.38,yaw:Math.PI/2,name:'レモンソーダ',radius:1.66,
  label:'レモンソーダを注文',use:()=>shopsUI.menu(cart.name)}
world.doors.push(cart)
const north=northStreet(kit,world,outside,core.clockFace)
floors.push(north.floor)
const reefTick=reef(outside,kit,shore.floors[0].material.map),sandGames=beach(outside,kit,world)
const hallPreview=metroGate(kit,world)
wallModels(kit, world)
// Last, so the seats and doors above keep the numbers already on the wire.
floors.push(...upperStreet(kit,world,outside,embeddedWaterfront,shore.windows))
for(const stall of stalls)world.doors.push({...stall,radius:1.6,label:stall.name+'で注文',use:()=>shopsUI.menu(stall.name)})
const shrine=shrineQuarter(kit,world,outside)
floors.push(...shrine.floors)
const hallFront=gameHall(kit,world,outside)
let lively
karaokeHouse(kit,world)
busStop(kit,world)
const arena=stadium(kit,world,outside)
let southern
floors.push(...arena.floors,...barRoof(kit,world,outside,()=>{
  visitRoom(12)
  if(inside?.plan?.i===12)climb({x:-5.75,z:-84.65,dir:half})
}).floors,...(southern=southStreet(kit,world,outside)).floors)
const angling=tackleStand(kit,world,outside)
const resort=hotel(kit,world,outside)
floors.push(...resort.floors)
for(const {arrive,...door} of resort.doors)world.doors.push(arrive?{...door,use:()=>visitRoom(hotelRoom,arrive)}:door)
// Through the windows of the hotel one sees the town as it is at this moment, without the house itself.
const panes=outlook({renderer,scene,light:()=>picture.level==='light',place:(u,v)=>({...fromHotel(u,v),floor:hotelFloor}),
  before(lens){
    outside.visible=true
    inside.group.visible=false
    const moved=[sky.tick(time,lens,0,false,false,programs.now()),resort.tick(time,lens,sky,true,[],.016),
      reefTick({x:lens.position.x,z:lens.position.z,swim:0},lens,programs.now()/1000,.016,sky.night)]
    // From high above, the air between has to be clear, or the town would drown in it.
    if(inside.keeper&&lens.position.y>30)scene.fog.density*=.24
    shore.tick(time,lens.position,sky.lamps,programs.now(),cruise.departure)
    southern.tick(lens.position)
    if(moved.some(Boolean))renderer.shadowMap.needsUpdate=true
    resort.within(true,inside.stay,renderer.shadowMap.needsUpdate)
  },
  after(){
    resort.within(false)
    outside.visible=false
    inside.group.visible=true
    sky.tick(time,camera,0,'window',false,programs.now())
    resort.tick(time,camera,sky,false)
  }})
const windowed=()=>!!inside&&(inside.plan?.i===hotelRoom||!!inside.stay||!!inside.keeper)
const bikes=bikeRacks(kit,world,outside)
const festive=newYear(world,outside)
kit.finish(36)
const climate = localClimate(outside, kit, sky)
const forecast = weatherFeed(climate)
const view = viewSettings()
const player = actor('ゲスト', 0, 0, 13)
const gallery = panorama(player, camera)
const programs = new VenueSync()
const music = new Music(programs.channels.club)
music.proximity = 0
const radio = new HillRadio(music, renderRadio, programs.channels.hill)
radio.proximity = 0
const jukebox = new Jukebox(music, () => jukeMenu.draw(), programs.channels.bar)
const broadcast = station(music, toast)
const greet = createGreetings()
const clubCrowd = audience(world, npcs)
const pierCrowd = audience(world, npcs, { spots: seatsOfPier, on: atPier, reach: 46, pace: 1.35, extra: 4, dance: false, taken: p => clubCrowd.has(p) })
const spectators = { has: p => clubCrowd.has(p) || pierCrowd.has(p) }
const pianist = actor('奏',indoorAvatar('ほたる'),piano.x,piano.z,{npc:true,hidden:true})
const playPiano=streetPiano(music,pianist),playRoof=streetPiano(music,null,undefined,'silo')
const showFireworks=display(outside,sky), watchers=beachAudience(world)
const surfer=actor('しお',indoorAvatar('ほたる'),45,37,{npc:true,swim:1,gear:2,hidden:true})
// Counter staff stay with their stalls, outside the roaming NPC simulation.
const sodaSeller=actor('ゆず',avatarIndex('bear'),cart.x-2.66,cart.z,{npc:true,dir:half,stand:.5})
const beachSeller=actor('なぎ',avatarIndex('fox'),counter.x-1.86,counter.z-.89,{npc:true,dir:half,stand:.39})
const booths=[],staff=stallStaff(shrine.fair,booths),keepers=shopStaff(world)
const iwao=regular({player,panel:(...a)=>panel(...a),modal:$('modal'),toast:(...a)=>toast(...a),drawFigure,nearby:()=>onlineChat.nearby(),day:()=>dayOf(Date.now())})
const actors = [player, ...npcs, pianist,surfer,...watchers.guests,sodaSeller,beachSeller,...staff.people,...keepers.people,iwao.person],
  visuals = actors.map((p) => makeVisual(p, scene, view))
let time = 0,
  playing = false,
  robe = robeChoice(),
  worn = outfits(),
  purseName = '',
  wavesEnabled = false,
  fountainEnabled = false,
  bells = false,
  lastMinute,
  yaw = 0.04,
  pitch = 0.164,
  zoom = 9.3,
  path = [],
  zone = '',
  mode = 0,
  // Whatever lets go of the keys lets go of the stick as well.
  keyboard = new (class extends Set { clear() { super.clear(); fingers?.still() } })()
const phone = matchMedia('(pointer: coarse)').matches
var fingers
const lives = new Map()
const muted = new Set()
const routines = outings(world, npcs, spectators, muted)
const cats = streetCats(world)
const drawStreet = streetView(outside, cats.cats)
const passing = handover(scene)
const hidden = secrets(outside, player, cats.cats, toast, (from, poi) => passing.give(from, visuals[0].mesh.position, poi, time))
const corners = rummage({ scene, player, camera, toast, wallet: () => ownPurse,
  hand: (from, poi) => passing.give(from, visuals[0].mesh.position, poi, time),
  gesture(id) {
    if (!perform(player, id, time)) return false
    onlineChat.gesture(id)
    return true
  },
  people: () => [...npcs, ...keepers.people].filter(p => p.room === 'inside'),
  floor: () => ground,
  audio: () => { if (music.volume) music.unlock(); return music.ctx }, volume: () => music.mutedByUser ? 0 : music.volume })
let ownPurse, place = ''
const combing = beachcomb({ root: outside, player, toast })
function seatNeighbors(){
  return npcs.concat(watchers.guests.filter(p=>!p.hidden),iwao.seated(),onlineChat.nearby())
}
const trail = seasonalWalk(outside)
const clockKey = 'gikorave.clock.v1'
let savedMode
try {
  savedMode = localStorage.getItem(clockKey)
} catch {}
const clock = new DayCycle(savedMode, Date.now())
const period = () => periods[mode]
let lastSecond
let towerTime = japanTime(Date.now())
const {
  ai,
  mount: mountAI,
  refresh: refreshAI,
} = aiPanel(
  () => ({
    place: source($('where')),
    weather: climate.weather,
    timeOfDay: period(),
    period: period() + '・ゲーム内は' + climate.season + 'の' + climate.weather,
    track:
      music.inside && music.playing
        ? music.track.label
        : broadcast.active
          ? broadcast.title
          : radio.playing && (inside?.screen || hillLevel(player) > 0)
            ? radio.track.label
            : null,
    people: npcs,
    nearest: inside ? clerk : npcs.find((p) => !p.hidden && p.room === player.room),
    neighborhood: (p) =>
      p.room === 'inside' ? entrance?.name : destinationOf(p)?.name,
  }),
  panel,
  (talk, resident) => {
    if (!resident || resident.hidden) return
    if (seaside.busy) return toast('先に観覧車やピアノの利用を終えてください')
    if (cruise.busy) return toast('先に船を降りてください')
    if (player.gallery) changeFloor(false)
    if (resident.room === 'island' && player.room !== 'island') return guideToShip()
    const dest = visitPoint(resident, resident.room === 'inside' ? ground : world, npcs)
    if (!dest) {
      toast('今は近くに立てる場所がありません')
      return
    }
    if (!playing || resident.room !== player.room) go(dest)
    else {
      chat.select(null)
      path = []
      keyboard.clear()
      stopScope()
      player.swim=undefined
      Object.assign(player, { x: dest.x, z: dest.z, action: 'idle', under: !!dest.under })
    }
    player.seat = null
    player.dir = dest.yaw + Math.PI
    yaw = dest.yaw - 0.25
    zoom = inside ? 5.7 : 6.4
    pitch = 0.26
    modal.close()
    if ($('log').hidden) $('fold').click()
    if (talk) chooseNPC(resident)
    else chat.select(null)
  },
)
const chat = localChat(player, npcs, () => time, ai)
const keeper = npcs.find(n => n.name === '灯台守')
function guideToShip() {
  go(harbor)
  toast('錨の印の先から船に乗り、灯台で降りてください')
}
function liveDestination(v) {
  if (v.id === 'island') return island
  if (v.id === 'sea') return harbor
  return v.door ? world.doors.find((door) => door.name === v.door) : places.find((p) => p.id === v.id)
}
const cruise = passengers(player, {
  now: () => programs.now(), send: op => onlineChat.cruise(op, world),
  place: shore.place, toast, talk: chooseNPC, returnHome: () => go(harbor),
  changed() {
    path = []
    ring.visible = false
    keyboard.clear()
    drag = null
    photo.close()
    stopScope()
    chat.select(null)
    const riding = !!player.ticket
    for (const id of ['sit', 'dance', 'style']) $(id).disabled = riding
    yaw = riding ? .78 : player.room === 'island' ? 0 : -half
    pitch = riding ? .29 : player.room === 'island' ? .27 : .21
    zoom = riding ? 8.8 : 7.4
    updateZone()
    if (player.room === 'island' && $('liveBody').hidden) toast('灯台に到着。桟橋から乗船、ルーラでも帰港できます')
  },
})
let wheelOverview = true
$('wheelView').onclick = () => {
  wheelOverview = !wheelOverview
  $('wheelView').textContent = wheelOverview ? '座席から見る' : '全体を見る'
}
const seaside = seasideVisit(player,{
  now:()=>programs.now(),track:()=>trackFor(mode),
  send:(op,track)=>onlineChat.attraction(op,world,track),toast,
  leaving:()=>recitals.finish(),
  changed(kind){
    keyboard.clear()
    path=[]
    drag=null
    ring.visible=false
    photo.close()
    stopScope()
    chat.select(null)
    for (const id of ['sit','dance','style']) $(id).disabled=!!kind
    yaw=kind==='wheel' ? 1.15:isPiano(kind)?-.48:-half
    pitch=kind==='wheel' ? .22 : isPiano(kind) ? .33 : .24
    zoom=kind==='wheel'?6.7:6.8
    updateZone()
    if(kind==='wheel') {
      wheelOverview = true
      $('wheelView').textContent = '座席から見る'
    }
  }
})
const desk = keeperDesk(data=>onlineChat.desk(data))
const notices = noticeBoard(player, panel, data=>onlineChat.note(data), desk)
const bank = bankLine({ toast, hand: m => fire.message(m) || giving.message(m), opened(made) {
  const mine = ownPurse, say = made?.gift ? 'ようこそ！ はじめての方に' + made.gift + 'ポイをプレゼント。左上の「ポイ」でおさいふが見られます' : made?.moved ? 'これまでの' + made.moved + 'ポイを、街のおさいふに移しました' : ''
  if (say) setTimeout(() => { if (playing && ownPurse === mine) toast(say) }, 1400)
} })
const mona = monachat({ player, panel, modal: $('modal'), toast: (...a) => toast(...a), send: m => onlineChat.easel(m), muted: id => onlineChat.muted(id), nearby: () => onlineChat.nearby(),
  speakers: () => [player, clerk, visitor, ...keepers.people.filter(p => p.indoor)].filter(p => !p.hidden) })
filmClock.now = () => programs.now()
const filmSound = roomSound({ audio: () => { if (music.volume) music.unlock(); return music.ctx }, volume: () => music.mutedByUser ? 0 : music.volume })
const film = cinema({ player, hall: () => inside?.film, volume: () => music.mutedByUser ? 0 : music.volume, toast: (...a) => toast(...a), modal: $('modal'), game: $('game'),
  sit: () => { if (nearbySeat(ground, player, seatNeighbors()).slot) $('sit').click() } })
// What the keeper says to everybody and does with the sky (bulletin.js).
const townNews = bulletin({ climate, clock, language, modal: $('modal'), rejoin: () => onlineChat.rejoin(), tell: list => onlineChat.notes(list), turned: () => refreshClock(12),
  changed() { forecast.render(); showHour(); keep.changed() } })
const onlineChat = townChat(player, scene, returnToArrival, {
  bank,
  bulletin: townNews,
  easel: mona,
  desk,
  dome: { connect: ok => stars.connect(ok), disconnect: () => stars.disconnect(), receive: m => stars.receive(m) },
  karaoke: { connect: (...args) => sing.connect(...args), disconnect: () => sing.disconnect(), receive: m => sing.receive(m) },
  booth: { connect: (...args) => djs.connect(...args), disconnect: () => djs.disconnect(), receive: m => djs.receive(m) },
  hideout: { connect: ok => hideout.connect(ok), disconnect: () => hideout.disconnect(), receive: m => hideout.receive(m) },
  cards: { connect: (...args) => cardRoom.connect(...args), disconnect: () => cardRoom.disconnect(), receive: m => cardRoom.receive(m) },
  bowling: { connect: (...args) => bowlingHall.connect(...args), disconnect: () => bowlingHall.disconnect(), receive: m => bowlingHall.receive(m) },
  keep: { welcome: m => intoKeeperRoom(m), barred: code => outOfKeeperRoom(code), receive: m => keep.receive(m), key: () => keep.way && bank.key, aired: () => keep.changed() },
  cruise,
  seaside,
  notices,
  match: (...args) => matches.receive(...args),
  matchError: text => matches.failure(text),
  shogi: (...args) => shogi.receive(...args),
  shogiError: text => shogi.failure(text),
  peersChanged: () => { matches.peersChanged(); shogi.peersChanged(); keep.peersChanged() },
  drink: (m, name) => street.receive(m, name),
  tandem: m => cycle.receive(m),
  bikes: { connect: (...args) => stood.connect(...args), disconnect: () => stood.disconnect(), receive: m => stood.receive(m) },
  view,
  music: programs,
  toast,
  context: () => music.ctx,
  distanceTo(v) {
    const from = entrance || player, to = liveDestination(v)
    return Math.hypot(from.x - to.x, from.z - to.z)
  },
  go(id, host) {
    if (seaside.busy) return toast('先に観覧車やピアノの利用を終えてください')
    if (cruise.busy) return toast('先に船を降りてください')
    if (player.gallery) changeFloor(false)
    if (id === 'island' && player.room !== 'island') return guideToShip()
    const v = venue(id)
    const dest = liveDestination(v)
    modal.close()
    if (v.door) {
      if (entrance !== dest && inside?.plan?.id !== id) {
        if (inside) leaveShop()
        nearest = dest
        $('door').click()
      }
    } else go(dest)
    if (host) {
      const target = onlineChat.position(host)
      const point = target && visitPoint(target, ground, npcs)
      if (point) {
        moveDoor(point.x, point.z, point.yaw, player.room)
        player.under = point.under
      }
    }
  },
})
// Who may come into the room of the keeper, who is invited there, and the computer on its desk.
const keep = keepPanel({ panel, modal: $('modal'), toast: (...a) => toast(...a), online: onlineChat, wallet: () => ownPurse, key: () => bank.key, go: key => toKeeperRoom(key), home: () => inside?.keeper && leaveShop(), letters: () => notices.toKeeper(), travel, town: townNews,
  // The monitors: another way of looking at the town from the room (keep-eye.js).
  eye: {
    get active() { return games.playing === 'eye' },
    open(what) { $('modal').close(); if (inside?.keeper) games.open('eye', { free: true, ...what }) },
    follow(id) { if (this.active) { $('modal').close(); games.test({ follow: id }) } else this.open({ follow: id }) },
    back: () => $('modal').close(),
    spot() { if (!this.active) return; const { room, goal: { x, z } } = games.look(); return { room: room === out ? roomAt(x, z) : room, x, z } },
    posts: views => keepersRoom()?.outlook.posts(views.filter(v => v.room === out).map(postOf)),
  },
  roomName(room) { const n = /^door(\d+)$/.exec(room ?? '')?.[1]; return n === undefined ? '' : n < 60 ? world.doors[n]?.name : rooms.find(r => r.i === n - 60 && !unlisted.has(r.i))?.name } })
const street = streetMenu(player, npcs, onlineChat, panel, toast, () => time, () => ownPurse, where => {
  const near = world.vendors.map((v,i) => [Math.hypot(v.x-player.x,v.z-player.z),i]).sort((a,b) => a[0]-b[0])[0]
  hidden.search(near[1], where)
}, (person, poi) => {
  const giver = visuals[actors.indexOf(person)]
  if (giver) passing.give(giver.mesh.position, visuals[0].mesh.position, poi, time)
}, () => giving, () => sea, robe, drawFigure, () => studio)
const giving = handPoi({ player, online: onlineChat, panel, modal: $('modal'), toast, wallet: () => ownPurse, line: bank, fly(from, to, poi) {
  if (!from || !to) return
  // Whoever receives it is followed while the money is on its way.
  const at = p => ({ get x() { return p.x }, get y() { return visuals[0].mesh.position.y }, get z() { return p.z } })
  passing.give(at(from), at(to), poi, time)
} })
const canTalkTo = (p) => p.room === player.room && Math.hypot(p.x - player.x, p.z - player.z) <= 12
function chooseNPC(p) {
  if (!playing || p.hidden) return
  if(p===sodaSeller || p===beachSeller){
    if(inside || player.swim || player.ticket || player.activity || player.seat)return
    const front=p===sodaSeller?cart:counter
    const action=front===cart?world.doorAt(player):beachAction()
    if(front===cart?action===cart:action?.house){
      path=[]
      keyboard.clear()
      return action.use()
    }
    if(Math.hypot(player.x-front.x,player.z-front.z)<14)return setPath(world.route(player,front))
    return toast('カウンターの前に来てね')
  }
  if (p.keeper) {
    if (p.room !== player.room || Math.hypot(player.x - p.x, player.z - p.z) > 14) return toast('もう少し近づいてください')
    // Behind a harbour counter: order there, or walk up to it first.
    if (p.shop) {
      if (player.swim || player.ticket || player.activity || player.seat) return
      const front = world.doors.find(d => d.name === p.shop)
      path = []
      keyboard.clear()
      return world.doorAt(player) === front ? front.use() : setPath(world.route(player, { x: front.x, z: front.z }))
    }
    keyboard.clear()
    if (p === iwao.person) return iwao.talk()
    perform(p, 'wave', time)
    return toast(p.name + '「' + (p.hush && ownPurse?.kobans ? p.hush : p.line) + '」', true)
  }
  if (p.stall !== undefined) {
    if (inside || player.ticket || player.activity || player.seat) return
    const front = staff.counter(p)
    if (world.doorAt(player) === front) {
      path = []
      keyboard.clear()
      return front.use()
    }
    if (Math.hypot(player.x - front.x, player.z - front.z) < 14) return setPath(world.route(player, { x: front.x, z: front.z }))
    return toast('屋台の前に来てね')
  }
  if (p===pianist) return toast('奏がピアノを演奏中です♪')
  if (!canTalkTo(p)) {
    toast('同じ場所でもう少し近づいてください')
    return
  }
  keyboard.clear()
  path = []
  p.wait = time + (ai.enabled ? 9 : 35)
  onlineChat.local()
  chat.select(p)
}
visuals.forEach((v, i) => {
  if (i) v.nam.onclick = () => chooseNPC(actors[i])
})
let toastHandle
function toast(text, above = false) {
  clearTimeout(toastHandle)
  $('toast').classList.toggle('above', above === true)
  $('toast').textContent = text
  dress($('toast'))
  $('toast').hidden = false
  toastHandle = setTimeout(() => ($('toast').hidden = true), Math.max(2450, text.length * 90))
}
const modal = $('modal')
function panel(name, html) {
  $('contents').innerHTML = html
  modal.scrollTop = 0
  modal.querySelector('h2').textContent = name
  keyboard.clear()
  path = []
  if (!modal.open) modal.showModal()
}
document
  .querySelectorAll('[data-icon]')
  .forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))
const teller=banking({panel,toast,wallet:()=>ownPurse,line:bank,modal})
const paidFor=(work,result)=>thanksFor(ownPurse.work(work,result))
const picker = avatarPicker(player, robe, worn), openCloset = closet(player, panel, picker.redraw, toast, worn)
const barAudio=()=>{if(music.volume)music.unlock();return music.ctx},barLevel=()=>music.mutedByUser?0:music.volume
const barman=()=>keepers.people.filter(p=>p.indoor&&!p.hidden).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]
const glasses=barDrinks({player,sound:barAudio,volume:barLevel,keeper:barman})
const stood=bikesLeft({root:outside,world,toast:(...a)=>toast(...a),send:m=>onlineChat.bikes(m)})
const cycle=cycling({left:stood,player,world,toast,audio:barAudio,volume:barLevel,halt(){path=[];keyboard.clear();ring.visible=false},online:onlineChat})
const tipsy=tipsyView({player,panel,modal,toast,sound:()=>glasses.sound})
const shopsUI=shopPlay(player,panel,modal,toast,()=>time,openCloset,()=>music.mutedByUser?0:music.volume,visitRoom,hidden,{left:()=>worksLeft(ownPurse,'helping',ownPurse.now()),paid:right=>paidFor('helping',right),plates:()=>ownPurse.kobans,sell:()=>ownPurse.sell()},{
  busy:glasses.busy,clear:glasses.clear,enough:()=>tipsy.state.enough,sober:()=>!tipsy.state.stage,keeper:()=>barman()?.name??'店員',
  sip:meal=>meal.strength?tipsy.state.sip(meal.strength):meal.poured==='water'&&tipsy.state.water(),
  make(item,ready){path=[];keyboard.clear();glasses.start(item[1],inside.plan.i,inside.group,time,ready)},
},()=>stars.chart())
const cardFace=facesBy(drawFigure)
const cardRoom=cardTables({player,scene,view,online:onlineChat,toast,faceOf:p=>cardFace(p?.robe?{...p,avatar:lookOf(p)}:p)})
const bowlingHall=alleyRoom({player,scene,view,online:onlineChat,toast,faceOf:p=>cardFace(p?.robe?{...p,avatar:lookOf(p)}:p),now:()=>programs.now(),
  audio:()=>{if(music.volume)music.unlock();return music.ctx},volume:()=>music.mutedByUser?0:music.volume})
const denVoices=()=>inside?[clerk,visitor,...keepers.people.filter(p=>p.indoor)].filter(p=>!p.hidden):[]
const hideout=secretDen({root:outside,kit,player,panel,toast,wallet:()=>ownPurse,games:()=>games,place:()=>inside,send:m=>onlineChat.hideout(m),near:()=>onlineChat.nearby(),voices:denVoices,
  audio:()=>{if(music.volume)music.unlock();return music.ctx},volume:()=>music.mutedByUser?0:music.volume,
  info:()=>({now:ownPurse.now(),favors:ownPurse.favors,den:ownPurse.den,weather:climate.weather,season:climate.season})})
// The keeper's room, also while it is put aside for the monitors.
let aside=null
const keepersRoom=()=>inside?.keeper?inside:aside
const stopEye=()=>{if(games.playing==='eye')games.close()}
// One room of the town for the monitors: built as for a visitor, without anybody having come in.
const stage={
  get ground(){return ground},
  get start(){const s=inside?.start,i=inside?.plan?.i;return{x:s?.x??0,z:s?.z??-86.45,yaw:s?.yaw??s?.dir??(i===28?Math.PI:i===11?.2:0),only:i===11||i===31}},
  // The streets for a moment, for a small picture of them beside that of a room.
  peek(draw){
    if(inside){outside.visible=true;inside.group.visible=false;renderer.shadowMap.needsUpdate=true}
    draw()
    if(inside){outside.visible=false;inside.group.visible=true}
  },
  size(room){const {w=13,d=12}=rooms.find(r=>r.id===room)??{};return{w,d}},
  list:()=>[...world.doors.slice(0,60).flatMap((d,i)=>d.use||d.index!=null||wings[d.name]===2?[]:[{id:'door'+i,name:d.name,listed:true}]),...rooms.map(r=>({id:r.id,name:unlisted.has(r.i)?'':r.name,listed:!unlisted.has(r.i)}))],
  show(room){
    this.clear()
    if(room===out)return true
    const n=+(/^door(\d+)$/.exec(room)?.[1]??NaN),door=n<60&&world.doors[n]
    if(!(n>=60?rooms[n-60]:door))return false
    inside=n>=60?planRoom(n-60):shopRoom(door)
    ground=inside.ground
    outside.visible=false
    inside.group.visible=true
    for(const {unit} of inside.machines??[])if(unit?.mine)unit.connect(()=>ownPurse)
    if(n>=60)keepers.enter(n-60,ground,inside.group)
    return true
  },
  clear(){
    if(!inside)return
    takeDown()
    keepers.leave()
    renderer.shadowMap.needsUpdate=true
  },
}
// The room one has left is taken off the graphics card, and the town is there again.
function takeDown(){
  inside.group.visible = false
  const gone=putAway(inside.group,outside)
  if(inside.dispose)forget(gone)
  inside.dispose?.()
  if (windowed()) panes.close()
  inside = null
  ground = world
  outside.visible = true
}
const denGames={
  eye:o=>keepEye({...o,camera,renderer,scene,stage,watch:on=>onlineChat.watch(on),zone:roomAt,tune:(lens,within=false)=>{sky.tick(time,lens,0,within,false,programs.now());shore.tick(time,lens.position,sky.lamps,programs.now(),cruise.departure)},figure:id=>onlineChat.figure(id),roomName:keep.where,
    place:(room,at)=>room&&(room.startsWith('door')?keep.where(room):keep.where(areaOf(room,at?.x,at?.z))),keep,
    folk(){const at=new Map(onlineChat.people().map(p=>[p.id,p]));return onlineChat.townsfolk().map(p=>({...p,...at.get(p.id)}))},
    prepare(){aside=inside;player.unseen=true;const back=prepareTable();return()=>{back();aside=null;player.unseen=false;panes.close();inside?.outlook?.wake();cut=true}}}),
  cctv:o=>cctv({...o,camera,renderer,resize,height,zone:roomAt,prepare:()=>prepareTable(),watch:on=>onlineChat.watch(on),clock:()=>programs.now(),
    clear:(a,b)=>world.obstruct(a,b,.01)>.94,people:()=>[...actors.slice(1),...staff.people,...keepers.people.filter(p=>!p.indoor),...onlineChat.outdoors()]}),
  hack:o=>hackGame({...o,react:hideout.react,alarm:hideout.ring}),
  retro:retroGame,
  dj:o=>djGame({...o,booth:djs}),
}
const games=arcade({cards:cardRoom.game,bowling:bowlingHall.game,den:denGames,player,panel,toast,wallet:()=>ownPurse,
  sound:()=>{if(music.volume)music.unlock();return music.ctx},volume:()=>music.mutedByUser?0:music.volume,
  paid:paidFor,keeper:()=>keepers.people.find(p=>p.indoor&&!p.hidden),
  sit(machine){
    // At the card tables the town gives the chair.
    if(machine.table!==undefined||machine.free&&!machine.seat)return
    const slot=machine.seat
    if(machine.stand){
      // Nobody has to wait: a second visitor throws from beside the first.
      const {x,z,dir}=machine.stand,others=seatNeighbors()
      const wide=machine.stand.side==='x',free=[0,.62,-.62].find(d=>!others.some(p=>Math.hypot(p.x-x-(wide?d:0),p.z-z-(wide?0:d))<.5))??0
      Object.assign(player,{x:x+(wide?free:0),z:z+(wide?0:free),dir,seat:null,gesture:null,action:'idle'})
      return
    }
    if(player.seat?.slot===slot)return
    player.gesture=null
    Object.assign(player,{x:slot.x,z:slot.z,dir:slot.dir})
    sitDown(player,slot)
    stepSeat(player,1)
  },
  still(){path=[];keyboard.clear();ring.visible=false;drag=null;$('toast').hidden=true}})
const sing=karaokeRoom({player,box:()=>place==='door90'?inside?.machines?.[0]?.unit:null,online:()=>onlineChat,now:()=>programs.now(),toast,modal,game:$('game'),voiceGain:$('liveGain'),paid:paidFor,
  sound:()=>{if(music.volume)music.unlock();return music.ctx},volume:()=>music.mutedByUser?0:music.volume,
  sit:()=>{if(nearbySeat(ground,player,seatNeighbors()).slot)$('sit').click()},
  gesture:id=>{if(!player.seat&&perform(player,id,time))onlineChat.gesture(id)}})
const djs=djRoom({player,where:()=>place,machine:()=>inside?.plan?.i===32?inside.machines.find(m=>m.at):null,online:()=>onlineChat,games:()=>games,now:()=>programs.now(),toast,game:$('game'),
  raise(){music.mutedByUser=false;if(!music.volume)setVolume(32)},near:()=>[player,...onlineChat.nearby()],gesture:id=>{if(!player.seat&&!busyTable()&&perform(player,id,time))onlineChat.gesture(id)},
  sound:()=>{if(music.volume)music.unlock();return music.ctx},volume:()=>music.mutedByUser?0:music.volume})
const jukeShot=closeUp()
const jukeMenu=jukeboxMenu({jukebox,panel,modal,toast,quiet:()=>!music.volume,shared:()=>programs.shared,choose:(op,id)=>programs.choose('bar',op,id),watch(){if(!player.seat)jukeShot.start(time)}})
const busyTable=()=>matches.active()||shogi.active()||games.active()
world.doors.push(...shrineVisit({player,panel,toast,shrine,chime:()=>music.ambience?.rattle(),gesture:id=>{
  path=[]
  if(player.action==='walk')player.action='idle'
  if(!perform(player,id,time))return false
  onlineChat.gesture(id)
  return true
}}))
booths.push(...festivalVisit({panel,toast,modal,fair:shrine.fair,menu:shopsUI.menu,paid:paidFor}))
world.doors.push(...booths)
world.doors.push({x:startLine+1.1,z:laneAt(1.5),yaw:Math.PI/2,radius:2.3,reach:2.3,name:'競技場',label:'位置について（かけっこ）',use(){
  const others=onlineChat.nearby(),free=[0,1,2,3].filter(i=>!others.some(p=>Math.hypot(p.x-startLine-.6,p.z-laneAt(i))<.8))
  const lane=(free.length?free:[0]).sort((a,b)=>Math.abs(laneAt(a)-player.z)-Math.abs(laneAt(b)-player.z))[0],{x,z}=arena.ready(lane)
  player.seat=null
  path=[]
  Object.assign(player,{x,z,dir:-Math.PI/2,action:'idle'})
  yaw=Math.PI/2
  pitch=.2
  toast((lane+1)+'レーン　位置について…　走り出したら、ハードルの手前でジャンプ！',true)
}})
const sea = seaBook({ panel, modal, toast, wallet: () => ownPurse, renderer, keeper: () => keepers.people.find(p => p.indoor && !p.hidden)?.name ?? clerk?.name ?? '店員' })
const rod = fishing({ root: outside, player, toast, books: sea, wallet: () => ownPurse, busy: () => modal.open || photo.active() || busyTable() || !!scope || player.gallery,
  audio: () => { if (music.volume) music.unlock(); return music.ctx }, volume: () => music.mutedByUser ? 0 : music.volume,
  view: { get: () => [yaw, pitch, zoom], set: ([a, b, c]) => { yaw = a; pitch = b; zoom = c; cut = true } },
  halt() { path = []; keyboard.clear(); ring.visible = false },
  poles: () => world.solids.filter(b => b.radius < .5 && b.h - b.base > 2.2),
  // How much of the way from the visitor to a camera on that side is open.
  clear(a, d) {
    const y = floorOf(player) + 1.2, at = k => ({ x: player.x + Math.sin(a) * d * .89 * k, y: y + d * .45 * k, z: player.z + Math.cos(a) * d * .89 * k })
    return world.obstruct(at(0), at(1), .8, true)
  } })
const stars = stargazing({ player, renderer, panel, modal: $('modal'), toast: (...a) => toast(...a), now: () => programs.now(), send: m => onlineChat.dome(m),
  busy: () => modal.open || photo.active() || busyTable(), audio: () => { if (music.volume) music.unlock(); return music.ctx }, volume: () => music.mutedByUser ? 0 : music.volume,
  halt() { path = []; keyboard.clear(); ring.visible = false } })
const fire = hearth({ scene, player, toast, modal: $('modal'), books: sea, online: onlineChat, wallet: () => ownPurse, serve,
  busy: () => modal.open || photo.active() || busyTable(),
  audio: () => { if (music.volume) music.unlock(); return music.ctx }, volume: () => music.mutedByUser ? 0 : music.volume,
  halt() { path = []; keyboard.clear(); ring.visible = false },
  // The nearest free cushion.
  sit() {
    const slot = ground.seats.filter(s => s.kind === '座布団' && !occupied(s, player, seatNeighbors())).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0]
    if (!slot) return false
    player.gesture = null
    sit(slot)
    seatHint()
    return true
  },
  cheer() { if (perform(player, 'clap', time)) onlineChat.gesture('clap') } })
const sellHere = document.createElement('button')
sellHere.id = 'sellHere'
sellHere.className = 'glass'
sellHere.hidden = true
sellHere.onclick = () => sea.counter(buyers.findIndex(b => b.room === place))
$('nearActions').prepend(sellHere)
// What a resident asked for is waiting in the shop.
const favorHere = document.createElement('button')
favorHere.id = 'favorHere'
favorHere.className = 'glass'
favorHere.hidden = true
favorHere.textContent = '頼まれものを受け取る'
favorHere.onclick = () => {
  const i = street.favor.here(), p = keepers.people.find(p => p.indoor && !p.hidden) ?? clerk
  if (!inside || i === undefined) return street.asks(inside && entrance?.name)?.use()
  if (p && !p.hidden) perform(p, 'bow', time)
  street.favor.stop(i)
}
$('nearActions').prepend(favorHere)
world.doors.push(busLines({panel,toast,close:()=>modal.close(),go:p=>go(p),places:destinations}))
world.doors.push({ ...angling.door, use: () => sea.tackle() })
const beachAction=beachMenu(player,sandGames,panel,modal,toast,()=>time,openCloset,()=>{
  const route=world.route(player,{...landings[0]})
  if(route.length)route.at(-1).water={x:49.6,z:33.21}
  setPath(route)
},shopsUI.order)
const inShop = () => keepers.people.find(p => p.indoor && !p.hidden)?.name ?? clerk?.name ?? '店員'
const studio = studioOrders({ wallet: () => ownPurse, player, panel, toast, ground: () => ground, period, keeper: inShop })
const ordersHere = document.createElement('button')
ordersHere.id = 'ordersHere'
ordersHere.className = 'glass'
ordersHere.hidden = true
ordersHere.textContent = '依頼の写真'
ordersHere.onclick = () => studio.counter()
$('nearActions').prepend(ordersHere)
const workshop = craftRoom({ panel, modal, toast, wallet: () => ownPurse, renderer, books: sea, keeper: inShop,
  audio: () => { if (music.volume) music.unlock(); return music.ctx }, volume: () => music.mutedByUser ? 0 : music.volume })
const craftHere = document.createElement('button')
craftHere.id = 'craftHere'
craftHere.className = 'glass'
craftHere.hidden = true
craftHere.textContent = '小物を作る'
craftHere.onclick = () => workshop.open()
$('nearActions').prepend(craftHere)
const studyCamera = comparison(camera, renderer)
const photo = photoMode({
  renderer, scene, camera, player, toast, ground: () => ground,
  nearby: () => npcs.concat(onlineChat.nearby()),
  orders: studio.finding,
  cancelInput() { keyboard.clear(); drag = null; if (ownNow || fixed.on) { lookThrough(false); steadyNow = false; fixed.leave(); follow(0) } },
})
studio.shot.onclick = () => studio.take(photo.print)
// Leave whatever is going on, wherever that is, and come back to it after the game.
function prepareTable() {
    photo.close()
    stopScope()
    keyboard.clear()
    path = []
    drag = null
    ring.visible = false
    $('toast').hidden = true
    player.gesture = null
    const shop = entrance, room = inside
    if (room) {
      room.group.visible = false
      inside = entrance = null
      ground = world
      outside.visible = true
    }
    if (player.room !== zone) updateZone()
    return () => {
      if (room) {
        inside = room
        entrance = shop
        ground = room.ground
        outside.visible = false
        room.group.visible = true
      }
      if (player.room !== zone) updateZone()
    }
}
const matches = matchUI({world, scene, board, player, npcs, online: onlineChat, view, panel, toast, prepare: prepareTable, won:level=>paidFor('othello',level)})
const shogi = shogiUI({world, board: shrine.board, player, online: onlineChat, panel, toast, prepare: prepareTable, won:level=>paidFor('shogi',level),
  sound:()=>{if(music.volume)music.unlock();return music.ctx},volume:()=>music.mutedByUser?0:music.volume})
$('close').onclick = () => modal.close()
// touch pointerup opens a street menu before the browser synthesizes its
// click. Reject only that click, even if it lands on a newly mounted button.
let openedOnRelease=false
document.addEventListener('pointerdown',()=>{openedOnRelease=false},true)
modal.addEventListener('click',e=>{
  if(!openedOnRelease || !e.detail)return
  openedOnRelease=false
  e.preventDefault()
  e.stopImmediatePropagation()
},true)
let backdropPress = false
modal.onpointerdown = e => {
  backdropPress = e.target === modal
}
modal.onclick = (e) => {
  const dismiss = backdropPress && e.target === modal
  backdropPress = false
  if (dismiss) {
    const b = modal.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) modal.close()
  }
}
const nameBook = keptName((() => { try { return localStorage } catch {} })())
$('nickname').value = nameBook.name
$('keepName').checked = nameBook.on
$('keepName').onchange = e => nameBook.choose(e.target.checked)
const enter = () => {
  if (playing || studyCamera) return
  nameBook.entered($('nickname').value)
  music.unlock()
  if (music.ctx) music.ctx.onstatechange = () => {
    if (music.ctx.state === 'running') programs.refresh()
  }
  programs.start()
  radio.play()
  player.name = Array.from($('nickname').value.trim()).slice(0, 12).join('') || 'ゲスト'
  let storage
  try { storage = localStorage } catch {}
  // Asked first: entering leaves traces of its own.
  const fresh = newcomer(storage)
  ai.interests.identify(player.name)
  purseName = robe.purseOf(player.name)
  ownPurse = purse(storage, purseName)
  bank.start(ownPurse, storage, purseName, fresh)
  arrived(storage)
  hidden.start(player.name, ownPurse)
  combing.start(ownPurse)
  street.start()
  playing = true
  rest(outside)
  onlineChat.enter()
  $('arrival').hidden = $('arrivalTip').hidden = true
  $('game').hidden = $('leaveTop').hidden = false
  if (Math.abs(yaw - 0.04) < 0.002) yaw = 0
  updateZone()
  chat.clear()
}
$('enter').onclick = enter
const newsHtml = () => updatesHtml(language(), 0, undefined, withNews(newsKept()))
const showUpdates = () => {
  panel('更新情報', newsHtml())
  freshNews().then(other => { if (other && modal.open && $('contents').firstElementChild?.matches('.updates')) $('contents').innerHTML = newsHtml() })
}
$('entryUpdates').onclick = showUpdates
// The button names the other language, in that language.
function otherLanguage() {
  const en = language() === 'en'
  $('entryLanguage').textContent = en ? '日本語' : 'English'
  $('entryLanguage').lang = en ? 'ja' : 'en'
}
$('entryLanguage').onclick = () => { setLanguage(language() === 'en' ? 'ja' : 'en'); otherLanguage() }
startLanguage()
otherLanguage()
function returnToArrival(rename) {
  stopEye()
  stopScope()
  seaside.reset()
  matches.stop(false)
  shogi.stop(false)
  games.close()
  if (player.gallery) changeFloor(false)
  photo.close()
  // Keep the entry screen usable even if the network went away during play.
  playing = false
  tipsy.clear()
  $('tipsyVeil').hidden = $('tipsyTag').hidden = true
  modal.close()
  if (inside) leaveShop()
  cycle.off('', true)
  moveDoor(0, 13, 0, 'street')
  yaw = 0.04
  pitch = 0.164
  zoom = 9.3
  ring.visible = false
  drag = null
  programs.stop()
  music.ambience?.silenceBell()
  radio.stop()
  jukebox.approach(false)
  music.stop()
  music.inside = false
  music.proximity = radio.proximity = 0
  music.ctx?.suspend().catch(() => {})
  chat.endSession()
  ai.disable()
  street.stop()
  $('game').hidden = $('leaveTop').hidden = $('toast').hidden = true
  picker.arrive()
  $('arrival').hidden = $('arrivalTip').hidden = false
  $('nickname').value = rename ? player.name : nameBook.name
  player.name = 'ゲスト'
  if (rename) {
    $('nickname').focus()
    $('nickname').select()
  }
}
$('leaveTop').onclick = () => onlineChat.requestExit()
function go(dest) {
  stopScope()
  if (seaside.busy) return toast('先に観覧車やピアノの利用を終えてください')
  if (cruise.busy) return toast('先に船を降りてください')
  if (player.gallery) changeFloor(false)
  player.seat = null
  if (inside) leaveShop()

  Object.assign(player, { x: dest.x, z: dest.z, dir: dest.yaw, room: dest.id, action: 'idle', swim:undefined, under:!!dest.under })
  path = []
  cut = true
  const portraitHill = dest.id === 'hill' && camera.aspect < 0.8
  yaw = dest.yaw - (portraitHill ? 0.062 : 0)
  pitch = { hill: 0.107, stairs: 0.137, club: 0.139, plaza: 0.061, arcade: 0.165, sea: 0.107, street: 0.21, jinja: .19 }[
    dest.id
  ] ?? .21
  zoom =
    {
      hill: portraitHill ? 6.95 : 5.19,
      club: camera.aspect < 0.8 ? 11.2 : 8.68,
      plaza: 10.2,
      arcade: 7.8,
      stairs: 7.7,
      street: 9.3,
      jinja: 5.2,
    }[dest.id] ?? 7.75
  if (dest.zoom) {
    pitch = dest.pitch
    zoom = dest.zoom
  }
  if (!playing) enter()
  keyboard.clear()
  modal.close()
  updateZone()
  chat.clear()
}
// Who is where, in the two lists of places. Kept up to date for as long as one of them is open.
function countPlaces() {
  const spots = document.querySelectorAll('#contents .dest em, #contents [data-room] em, #indoorList em')
  if (!spots.length) return
  const now = headcount([...(playing && !onlineChat.veiled ? [{ id: 'me', room: inside ? place : player.room, at: inside ? null : player }] : []), ...onlineChat.people()], onlineChat.hosts())
  const words = ({ players, live }) => players + '人' + (live ? '・配信中 ' + live + '人' : '')
  const show = (el, text, busy, live) => {
    if (el.textContent !== text) el.textContent = text
    el.classList.toggle('busy', busy)
    el.classList.toggle('onAir', live)
  }
  const hiddenRoom = key => key.startsWith('door') && unlisted.has(key.slice(4) - 60)
  const sum = keys => keys.map(now.of).reduce((a, b) => ({ players: a.players + b.players, live: a.live + b.live }), { players: 0, live: 0 })
  document.querySelectorAll('#contents .dest').forEach((b, i) => {
    const p = destinations[i], n = now.of(p), npc = npcs.filter(n => destinationOf(n) === p && !n.hidden).length
    show(b.querySelector('em'), (playing && !inside && p === destinationOf(player) ? '現在地　' : '') + words(n) + '　NPC ' + npc, n.players > 0, n.live > 0)
  })
  document.querySelectorAll('#contents [data-room]').forEach(b => {
    const n = now.of('door' + (60 + +b.dataset.room))
    show(b.querySelector('em'), words(n), n.players > 0, n.live > 0)
  })
  const indoors = now.rooms.filter(k => k.startsWith('door') && !hiddenRoom(k)), n = sum(indoors)
  if ($('indoorList')) show($('indoorList').querySelector('em'), words(n), n.players > 0, n.live > 0)
  const shops = sum(indoors.filter(k => k.slice(4) < 60))
  if ($('shopCount')) $('shopCount').textContent = '通りに面したお店の中：' + words(shops)
}
$('rooms').onclick = () => {
  panel(
    'ルーラ',
    (playing && onlineChat.veiled ? '<p class="keepAway">いまは姿を隠しています。行き先を選ぶと、部屋を出て、街のみんなに姿が見えるようになります。</p>' : playing && keep.way ? '<button id="keepWay"><strong>管理人の部屋</strong><small>この行は、入ってよい人にだけ見えています</small></button>' : '') +
    (playing ? '<button id="indoorList">室内と地下街　<em></em>　→</button><button id="townPlans">街の伝言板</button>' + (onlineChat.veiled ? '' : '<button id="tableLink">オセロ</button><button id="shogiLink">将棋</button>') + '<div id="liveDirectory"></div>' :
      '<small>移動すると入室します。同じ場所の配信を自動受信する設定では、直接接続で相手にIPアドレスが伝わる場合があります。入室前に設定を変更できます。</small>') +
    destinations
      .map(
        (p) =>
          '<button class="dest"><div><strong>' +
          p.name +
          '</strong><small>' +
          p.hint +
          (p.id === 'club'
            ? music.playing
              ? '　演奏中'
              : '　ダンス可'
            : p.id === 'hill'
              ? '　高台ラヂヲ'
              : '') +
          '</small></div><em></em></button>',
      )
      .join('') +
      '<p><small>屋外の' +
      destinations.length +
      '地点。歩いて移動することもできます。</small></p>',
  )
  if ($('indoorList')) $('indoorList').onclick=()=>{
    panel('室内と地下街', '<p>噴水広場の北、喫茶☆銀河と宵待の間から北通りへ。正面の校門を抜けると校庭、その奥が学校です。地下街へは西の商店街の階段から。ゲームセンターは、たこ焼き屋の並ぶ南の路地の西の突き当たりです。その手前のアーチを抜けると南通り、正面が銀行、右へ行った突き当たりがボウリング場です。その南の並木道の先、岬にギコシーサイドホテルがあります。客室へは、ホテルの1階のエレベーターで。</p><div class="roomGrid">'+rooms.filter(r=>!unlisted.has(r.i)).map(r=>
      '<button data-room="'+r.i+'">'+r.name.replace('地下街 居酒屋 名無し','地下街<br><span>居酒屋 名無し</span>')+(r.count?' <small>'+r.count+'席</small>':'')+'<em></em></button>').join('')+'</div><p><small id="shopCount"></small></p>')
    countPlaces()
    document.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>visitRoom(+b.dataset.room))
  }
  if ($('keepWay')) $('keepWay').onclick = keep.enter
  onlineChat.directory()
  notices.directory()
  matches.directory()
  shogi.directory()
  document.querySelectorAll('.dest').forEach((b, i) => (b.onclick = () => go(destinations[i])))
  countPlaces()
}
$('time').onclick = () => {
  if (clock.mode !== 'manual') toast('時刻を手動に切り替えました')
  clock.manualStep(Date.now())
  saveClock()
}
function saveClock() {
  try {
    localStorage.setItem(clockKey, clock.mode)
  } catch {}
  refreshClock(1.55)
}
let lastDusk = -Infinity
function refreshClock(seconds, now = Date.now()) {
  const next = clock.period(now)
  if (next !== mode) {
    mode = next
    if (playing && mode === 1 && bells && music.ambientVolume > 0 && !document.hidden &&
        music.ctx?.state === 'running' && now - lastDusk > 60000) {
      lastDusk = now
      music.ambience?.evening()
    }
    sky.set(mode, seconds)
    $('time').innerHTML = icon(mode ? 'sun' : 'moon') + period()
  }
  const label = { japan: clock.forced === null ? '日本時間' : '街の時間', manual: '手動', auto: '自動', local: '端末の時刻' }[clock.mode]
  $('time').title = label + '・押すと次の時間帯へ'
  showTowerTime()
}
// Why it is not the hour the clock tower shows.
function showHour() {
  const line = $('hourNow')
  if (line) line.textContent = clock.forced !== null && clock.mode === 'japan' ? 'いまは、管理人が街の時間を変えています（' + periods[clock.forced] + '）' : ''
}
function showTowerTime() {
  const display = $('towerTime')
  if (!display) return
  const { hour, minute, second } = towerTime
  display.textContent = [hour, minute % 60, second % 60].map((v) => String(v).padStart(2, '0')).join(':')
}
refreshClock(0)
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast('ブラウザの全画面操作をお使いください')
  }
}
$('options').onclick = () => {
  const volume = (id, name, value) => '<label>' + name + '<input type="range" id="' + id + '" value="' + Math.round(value * 100) + '"></label>'
  panel('設定', settingsHtml({
    general: (playing
      ? '<button id="changeLook">着せ替え</button><div id="session"><strong id="myName"></strong><button id="rename">ニックネーム変更</button><button id="leaveTown">街を出る</button></div>'
      : '') +
      '<label>言語 / Language<select id="languageChoice" data-own><option value="ja">日本語</option><option value="en">English</option></select></label>' +
      '<label>操作ガイド<input type="checkbox" id="guide"' + (!$('tips').hidden ? ' checked' : '') + '></label>' + (phone ? '<label>スティックで歩く<input type="checkbox" id="stickChoice"' + (stickView.on ? ' checked' : '') + '></label><small>画面の左半分をなぞると歩き、大きく倒すと早歩き。右半分をなぞると見回します。オフにすると、歩くのは地面のタップだけになります。</small>' : '') + '<button id="showUpdates">更新情報</button>',
    display: viewHtml() + picture.html() + '<section id="viewSettings"></section>',
    sound: volume('master', '音楽の音量', music.volume) + volume('ambient', '環境音の音量', music.ambientVolume) +
      '<label>海岸で波音を流す<input type="checkbox" id="waves"' + (wavesEnabled ? ' checked' : '') + '></label>' + '<label>噴水の近くで水音を流す<input type="checkbox" id="fountainSound"' + (fountainEnabled ? ' checked' : '') + '></label>' + '<label>時計塔の鐘・夕方のチャイム<input type="checkbox" id="bells"' + (bells ? ' checked' : '') + '></label>' +
      '<small>ピアノ音源 <a href="piano/CREDITS.txt" target="_blank" rel="noopener">Salamander Grand Piano</a> ／ Alexander Holm（<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>）</small>',
    sky: '<label>街の時間<select id="clockMode"><option value="japan">日本時間に合わせる</option><option value="manual">手動</option><option value="auto">自動（20分で1日）</option><option value="local">端末の時刻に合わせる</option></select></label><small>右上の時間帯を押すと手動に戻ります。<br>時計塔は常に日本時間です。<time id="towerTime"></time></small><small id="hourNow" class="hourNow"></small>' +
      '<h3>天気と季節</h3><strong id="weatherNow" role="status"></strong><small id="weatherDetail"></small>' +
      '<label>天気<select id="weather"></select></label>' +
      '<small>明るいうちに雨から晴れに変えると北の空に虹が出ます。晴れた夜は偶数分の始まりに北の空へ流れ星が現れます。</small>' +
      '<small>東京駅付近の気象データを15分ごとに更新。手動は自分の画面だけに反映します。<br>出典 <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>（<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>）を街の表示用に加工</small>' +
      '<label>季節<select id="season"></select></label><label>雨・雪・花びらの量<select id="density"></select></label>',
    chat: '<label>チャットの自動翻訳<input type="checkbox" id="translateChat"' + (onlineChat.words.on ? ' checked' : '') + '></label>' +
      '<small>ほかの人の発言の下に、いま表示している言語の訳を添えます（日本語と英語）。訳はAIが作るので、まちがうことがあります。だれかが翻訳を使っているときは、発言の文がCloudflareのAIに送られます。</small>' +
      '<label>配信を自動受信する<input type="checkbox" id="settingAuto"></label>' +
      '<small>同じ場所の配信に接続します。直接接続では相手にIPアドレスが伝わる場合があります。</small>' +
      '<section id="aiBox"></section>' +
      '<p>NPCの表示</p><small>非表示にしたNPCの発言も隠れます。</small><div id="mutelist"></div><small>NPCとの会話はほかの人には見えません。AIを無効にしても通常の会話で遊べます。</small>',
  }))
  mountTabs($('contents'), modal)
  $('translateChat').onchange = e => (onlineChat.words.on = e.target.checked)
  if (playing) {
    $('myName').textContent = player.name
    $('changeLook').onclick = openCloset
    $('rename').onclick = () => onlineChat.requestExit(true)
    $('leaveTown').onclick = () => onlineChat.requestExit()
  }
  if (phone) $('stickChoice').onchange = e => stickView.choose(e.target.checked)
  onlineChat.bindLive($('settingAuto'))
  $('showUpdates').onclick = showUpdates
  $('languageChoice').value = language()
  $('languageChoice').onchange = e => { setLanguage(e.target.value); otherLanguage(); townNews.redraw(); onlineChat.words.ask() }
  view.mount($('viewSettings'))
  $('viewChoice').onchange = e => chooseView(e.target.value)
  showTowerTime()
  showHour()
  mountAI()
  for (const [id, choices] of Object.entries({
    weather: [tokyo, ...Object.keys(weatherTypes)],
    season: [japanCalendar, ...seasons, '暦'],
    density: ['オフ', '標準', '多め'],
  })) {
    const field = $(id)
    choices.forEach((name, i) =>
      field.add(
        new Option(name === '暦' ? '端末の日付に合わせる' : name, id === 'density' ? String(i) : name),
      ),
    )
    field.value = String(climate.settings[id])
    field.onchange = () => {
      climate.change({ [id]: id === 'density' ? Number(field.value) : field.value })
      forecast.changed()
    }
  }
  forecast.render()
  $('clockMode').value = clock.mode
  $('clockMode').onchange = (e) => {
    clock.select(e.target.value, Date.now())
    saveClock()
    showHour()
  }
  $('bells').onchange = (e) => {
    bells = e.target.checked
    if (bells) music.ambience?.chime(player, mode === 0, climate.season)
    else music.ambience?.silenceBell()
  }
  $('fountainSound').onchange = (e) => {
    fountainEnabled = e.target.checked
    if (studyListener && fountainEnabled) music.unlock()
  }
  $('waves').onchange = (e) => {
    wavesEnabled = e.target.checked
  }
  $('ambient').oninput = (e) => music.setAmbience(+e.target.value / 100)
  $('master').oninput = (e) => setVolume(e.target.value)
  $('picture').onchange = (e) => picture.choose(e.target.value)
  $('guide').onchange = (e) => ($('tips').hidden = !e.target.checked)
  for (const p of npcs) {
    if (((p.clerk || p.visitor) && !inside) || (p.visitor && !ai.enabled)) continue
    const l = document.createElement('label')
    l.innerHTML = p.name + '<input type="checkbox" ' + (muted.has(p.name) ? '' : 'checked') + '>'
    l.querySelector('input').onchange = () => {
      p.hidden = muted.has(p.name)
      chat.hide(p)
      if (p.hidden) muted.add(p.name)
      else muted.delete(p.name)
      if (p.outing?.arrived && p.outing.target.enter) p.hidden = true
      refreshAI()
    }
    $('mutelist').append(l)
  }
}
$('help').onclick = () => {
  panel(
    '操作方法',
    '<div class="helpTools"><button id="helpUpdates">更新情報</button><a href="' + (language() === 'en' ? 'en/help/' : 'help/') + '" target="_blank" rel="noopener">くわしいヘルプ</a></div>' + [
      ['移動', 'WASD / 矢印 / クリック'],
      ['泳ぐ','海をタップ、または水際で「海に入る」。矢印・タップで泳ぐ'],
      ['潜る・浮上','道具を返して E またはボタン。沖のブイが遊泳範囲'],
      ['サーフィン','海の家で借り、南の浜で海へ。白波で E、左右で舵取り'],
      ['話しかける', '海辺では名前、街ではNPCか名前をクリック'],
      ['建物を出入り', '扉の前で E'],
      ['早歩き', phone ? 'スティックを大きく倒す' : 'Shift ＋ 移動'],
      ['自転車', '噴水広場の駐輪場で E またはボタン。B でベル、X で降りる。降りた場所にしばらく残り、また乗れる'],
      ['視点を回す', 'ドラッグ / Q・R'],
      ['見え方を変える（1人称・固定）', '設定の「画面」'],
      ['ズーム', 'ホイール'],
      ['発言 / 閉じる', 'Enter / Esc'],
      ['近くの席に座る・立つ', 'C'],
      ['踊る・止める', 'Space'],
      ['ダンス切替', 'V'],
      ['ジェスチャー', 'G → 1〜9・0・-・='],
      ['自販機・猫・お願い', '近づいて E'],
      ['伝言板・オセロ', '近づいて E / ルーラ'],
      ['飲み物・スタンプ帳', 'G のメニュー上部'],
      ['ルーラ / 操作方法', 'M / H'],
    ]
      .map(([a, b]) => '<div class="line"><span>' + a + '</span><b>' + b + '</b></div>')
      .join('') +
      '<p>ベンチや椅子を押すと近づいて座ります。席の近くで「座る」も使えます。海岸のパラソルの下では「寝そべる」でひと休み。移動すると自動で立ちます。スマホでは、画面の左半分をなぞると歩き、右半分をなぞると見回します。地面のタップでも移動でき、2本指で拡大・縮小。噴水の西で音楽を再生できます。</p>',
  )
  $('helpUpdates').onclick = showUpdates
}
$('fold').onclick = () => {
  const f = ($('log').hidden = !$('log').hidden)
  const fold = $('fold')
  fold.innerHTML = icon(f ? 'chat' : 'down')
  fold.title = f ? 'チャットを開く' : 'チャットを折りたたむ'
  fold.setAttribute('aria-label', fold.title)
  fold.setAttribute('aria-expanded', String(!f))
  $('game').classList.toggle('folded', f)
  matches.layout()
  shogi.layout()
  if (!f) {
    $('log').scrollTop = $('log').scrollHeight
    onlineChat.opened()
  }
  onlineChat.look()
}
let restAngle = 0, bed = null
const lie = createLie()
const isBath=slot=>slot?.kind==='湯船'||slot?.kind==='専用の湯'
const sitButton = $('sit')
function seatHint() {
  if (player.ticket || seaside.busy || player.gallery) return
  const sitting = player.action === 'sit'
  const { slot, full } = sitting ? {} : nearbySeat(ground, player, seatNeighbors())
  const label = !sitting && pianoNear(player)?'ピアノを弾く':sitting
    ? isBath(player.seat?.slot)?'上がる':player.seat?.slot.recline
      ? '起きる'
      : '立つ'
    : isBath(slot)?'入浴':slot?.recline
      ? '寝そべる'
      : slot
        ? slot.kind + 'に座る'
        : full
          ? '満席'
          : '座る'
  if (sitButton.dataset.label === label) return
  sitButton.dataset.label = label
  sitButton.innerHTML = icon(sitting ? 'stand' : 'seat') + '<span>' + label + '</span>'
  sitButton.classList.toggle('on', sitting)
  sitButton.classList.toggle('available', !!slot)
  sitButton.title = label + '（C）'
}
function sit(slot) {
  if (slot && occupied(slot, player, seatNeighbors())) {
    toast('この席は使用中です')
    return
  }
  if (slot?.recline) {
    // From one bed straight to the next: go on from the view that is shown.
    if (bed) { yaw += restAngle * lie.at; lie.to(0, 0, true) }
    // Frame the face from the outside of the chosen chair, away from the pole.
    const delta = slot.dir + slot.viewSide * (slot.viewTurn ?? 0.84) - yaw
    restAngle = Math.atan2(Math.sin(delta), Math.cos(delta))
  }
  if(slot?.kind==='ロングシート'){yaw=slot.dir+(slot.center.z< -90?.43:-.43);pitch=.19;zoom=3.92}
  if(slot?.kind==='湯船'){yaw=-1.38;pitch=.29;zoom=4.28}
  if(slot?.kind==='専用の湯'){pitch=.34;zoom=4.5}
  // High seats: keep the lens on the room side, below the roof.
  if(slot?.kind==='二階席'){const end=slot.center.z>-86;yaw=end?-1.5:-1.02;pitch=.14;zoom=end?3.5:5.4}
  if(slot?.kind==='ハンモック'){yaw=-1.1;pitch=.02;zoom=4.6}
  sitDown(player, slot)
}
sitButton.onclick = () => {
  if(player.swim)return toast('泳いでいる間は座れません')
  if(!player.seat && pianoNear(player))return seaside.context()?.use()
  path = []
  keyboard.clear()
  if (player.action === 'sit') player.action = 'idle'
  else {
    const { slot, full } = nearbySeat(ground, player, seatNeighbors())
    if (full) {
      toast('この席は使われています')
      return
    }
    sit(slot)
  }
  seatHint()
}
$('dance').onclick = () => {
  path = []
  toggleDance(player)
}
$('style').onclick = () => {
  player.move = (player.move + 1) % moves.length
  $('style').textContent = moves[player.move]
  player.action = 'dance'
  path = []
}
function setVolume(v) {
  music.setVolume(+v / 100)
  broadcast.setVolume()
  radio.setVolume(radio.volume)
  renderRadio()
  $('volume').value = v
}
$('volume').oninput = (e) => setVolume(e.target.value)
tracks.forEach((track, i) => $('track').add(new Option(track.label, String(i))))
programs.send = onlineChat.requestMusic
programs.onMode = shared => {
  $('radioMode').textContent = shared ? '選曲共有' : '一人用'
  if (!$('tempo').classList.contains('warn')) renderTrack()
}
programs.onMode(false)
// Recovery owns the seek until playback resumes. Normal drift checks then take over.
programs.channels.club.audio = () => music.recovery?.syncTarget
programs.channels.hill.audio = () => radio.recovery?.syncTarget
programs.channels.bar.audio = () => jukebox.recovery?.syncTarget
programs.channels.bar.change = () => jukebox.changed()
programs.channels.club.change = () => {
  const continuing = music.wanted
  music.stop()
  syncPlayer(continuing)
}
programs.channels.hill.change = () => {
  if (radio.wanted) radio.play()
  else renderRadio()
}
// "ended" can fire on every device at once. Only explicit choices go upstream.
music.onEnd = radio.onEnd = jukebox.onEnd = () => programs.refresh()
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) programs.refresh()
})
window.addEventListener('pageshow', () => programs.refresh())
$('previousTrack').onclick = () => programs.choose('club', 'previous')
$('nextTrack').onclick = () => programs.choose('club', 'next')
$('track').onchange = (e) => {
  const track = tracks[Number(e.target.value)]
  e.target.value = String(music.index)
  e.target.blur()
  if (track) programs.choose('club', 'select', track.src)
}
music.onRetry = hint => {
  if (!hint) return renderTrack()
  $('tempo').textContent = hint
  $('tempo').classList.add('warn')
}
music.onError = (error) => {
  const hint = playbackHint(error)
  $('tempo').textContent = hint
  $('tempo').classList.add('warn')
  $('play').innerHTML = icon('play')
  $('play').setAttribute('aria-label', '再生')
  if (music.inside) toast(hint)
}
function renderTrack() {
  $('track').value = String(music.index)
  $('tempo').classList.remove('warn')
  $('tempo').textContent = (programs.shared ? '選曲共有' : '一人用') + ' · ' +
    (music.index + 1) + '/' + tracks.length + ' · ' + music.track.bpm + ' BPM'
}
async function syncPlayer(continuing = false) {
  renderTrack()
  try {
    if ((music.inside || continuing) && !music.mutedByUser) await music.play(continuing)
    else music.stop()
  } catch (error) {
    music.onError(error)
  }
  $('play').innerHTML = icon(music.wanted ? 'pause' : 'play')
  $('play').setAttribute('aria-label', music.wanted ? '停止' : '再生')
}
$('play').onclick = () => {
  const stop = music.wanted
  programs.refresh()
  music.mutedByUser = stop
  syncPlayer()
}
function renderRadio() {
  const active = radio.wanted
  shore.radio.light(radio.playing)
  $('radio').toggleAttribute('data-on', radio.playing)
  $('radioPower').innerHTML = icon(active ? 'stop' : 'play')
  $('radioPower').setAttribute('aria-label', active ? 'ラジオを停止' : 'ラジオを再生')
  $('radioStatus').title = radio.playing ? radio.track.label : radio.failure || ''
  $('radioStatus').classList.toggle('warn', !!radio.failure)
  $('radioStatus').textContent = radio.failure
    ? radio.failure
    : !active
      ? '再生ボタンで放送を聴く'
      : !music.volume
        ? '設定で音楽が消音中'
        : !radio.playing && radio.volume
          ? '読み込み中…'
          : radio.track.label + (radio.volume ? '  •  再生中' : '  •  消音中')
}
function toggleRadio() {
  programs.refresh()
  radio.toggle()
}
$('radioPower').onclick = toggleRadio
$('radioNext').onclick = () => programs.choose('hill', 'next')
$('radioVolume').oninput = (e) => {
  radio.setVolume(+e.target.value / 100)
  renderRadio()
}
function updateZone() {
  const r = player.room
  if (playing && zone && zone !== r) chat.clear()
  zone = r
  player.place = place = inside?.plan?.id ?? (entrance ? 'door' + world.doors.indexOf(entrance) : r)
  corners.enter(place)
  onlineChat.move(place, entrance?.name)
  $('where').textContent = player.activity?.kind==='wheel' ? '観覧車' : player.ticket ? '遊覧船' : entrance?.name ?? destinationOf(player).name
  broadcast.visit(playing && !!inside?.screen)
  $('radio').hidden = !playing || (r !== 'hill' && !inside?.screen)
  $('sleeveTip').hidden = true
  if ($('radio').hidden) canvas.classList.remove('radioTarget')
  $('music').hidden = !playing || r !== 'club'
  programs.refresh()
  updateSound(0)
}
function updateSound(elapsed) {
  if (!playing) return
  const club = clubLevel(player), here = games.spy ? null : inside
  for (const source of [music, radio]) {
    const target = film.active ? 0 : source === music ? club : here?.screen ? (broadcast.active ? 0 : 1) : hillLevel(player)
    const level = approach(source.proximity, target, elapsed)
    if (source.proximity === level) continue
    source.proximity = level
    source.setVolume(source.volume)
  }
  // The jukebox is heard in its bar and, through the hatch, on the roof.
  const near12 = here ? +(here.plan?.i === 12) : onDeck(player.x, player.z) ? .32 : 0
  if (jukebox.proximity !== near12) {
    jukebox.proximity = near12 ? approach(jukebox.proximity, near12, elapsed) : 0
    jukebox.setVolume(jukebox.volume)
  }
  jukebox.approach(near12 > 0)
  // The programme continues outside earshot, even during a personal stop.
  const near = club > 0
  if (near !== music.inside) {
    music.inside = near
    if (near) syncPlayer()
  }
}
const petCat = { label: '猫をなでる', use: () => express('pet') }
const upstairs = { label: '展望台へ上がる', use: () => changeFloor(true) }
const downstairs = { label: '1階へ降りる', use: () => changeFloor(false) }
let reopenChat = false
function changeFloor(up) {
  if (up && !atLighthouseDoor(player)) return
  path = []
  ring.visible = false
  drag = null
  keyboard.clear()
  chat.select(null)
  if (up) {
    reopenChat = !$('log').hidden
    if (reopenChat) $('fold').click()
    gallery.enter()
  } else {
    gallery.leave()
    if (reopenChat && $('log').hidden) $('fold').click()
  }
  $('where').textContent = up ? '灯台展望台' : island.name
  $('game').classList.toggle('gallery', up)
  for (const id of ['sit','dance','style']) $(id).disabled = up
  $('photo').title = '写真モード（P）'
  $('photo').setAttribute('aria-label', up ? '景色を撮影' : '写真モード')
  if (up) toast('ドラッグで見回す・カメラで撮影', true)
  else $('toast').hidden = true
  locateDoor()
}
$('townView').onclick = () => gallery.aim('town')
$('portView').onclick = () => gallery.aim('port')
$('acrossView').onclick = () => gallery.aim('across')
$('closer').onclick = () => gallery.zoom(.78)
$('wider').onclick = () => gallery.zoom(1/.78)
$('returnNow').onclick=()=>go(harbor)
const planRoom=index=>isCinema(index)?theatre(scene,index-cinemaFirst,filmRooms[index-cinemaFirst],rooms[index]):memoryRoom(scene,rooms[index])
function visitRoom(index,arrive){
  if(seaside.busy||cruise.busy)return toast('先に乗り物や演奏を終えてください')
  modal.close()
  if(player.gallery)changeFloor(false)
  if(player.swim)dryLand()
  stopScope()
  if(index<0)return inside&&leaveShop()
  const exit=streetExit(index,world.doors)
  if(!exit)return toast('入口が見つかりません')
  if(inside)closeInterior()
  const plan=rooms[index]
  entrance={x:exit.x,z:exit.z,yaw:exit.yaw,name:plan.name}
  neighborhoodAction.label=exit.index===7||exit.index===5?'校庭に出る':exit.name==='地下街'?'地上へ戻る':'外に出る'
  const shows=isCinema(index)?index-cinemaFirst:-1
  inside=planRoom(index)
  neighborhoodAction.use=shows>=0?()=>toLobby(shows):()=>leaveShop()
  if(shows>=0){neighborhoodAction.label='ロビーへ戻る';inside.film.broken=film.broken}
  if(inside.stay){neighborhoodAction.label='1階へ降りる';neighborhoodAction.use=toHotelLobby}
  ground=inside.ground
  outside.visible=false
  inside.group.visible=true
  // Some machines look different for everybody.
  for(const {unit} of inside.machines??[])if(unit?.mine)unit.connect(()=>ownPurse)
  for(const link of inside.links){
    link.label??=link.index===11?'改札を通ってホームへ':link.index<0?'地上へ上がる':link.index===16?'奥の扉を調べる':rooms[link.index].name+' へ'
    if(ground.flight && link.index===ground.flight.to){
      link.label=link.index===11?'階段を降りてホームへ':link.index===15?'階段を上がる':'階段を上がって地下街へ'
      link.use=takeFlight
    }else if(link.act)link.use=()=>link.act({toast,bank:teller,panel,modal,visit:visitRoom,lobby:toHotelLobby,again(){nearest=null;locateDoor()}})
    else if(link.den)link.use=()=>hideout.use(link.den)
    else if(link.change)link.use=games.change
    else if(link.regular)link.use=iwao.talk
    else if(link.easel)link.use=mona.open
    else if(link.locker)link.use=()=>showPrizes(panel,ownPurse.prizes,renderer)
    else if(link.songs)link.use=()=>sing.open('find')
    else if(link.dj)link.use=djs.use
    else if(link.juke){inside.machines[0].unit.connect(jukebox);link.use=jukeMenu.open}
    else if(link.roof)link.use=climbOut
    else if(link.out)link.use=()=>leaveHotel(link.out)
    else if(link.to)link.use=()=>climb(link.to)
    else if(link.record)link.use=()=>{if(music.volume)music.unlock();toast(inside.machines[0].unit.turn(music.ctx,()=>music.mutedByUser?0:music.volume),true)}
    else if(link.game){
      const machine=inside.machines[link.at]
      link.use=()=>{
        if(machine.seat && player.seat?.slot!==machine.seat && occupied(machine.seat,player,seatNeighbors()))return toast('ほかの人が遊んでいます。となりの台へどうぞ')
        games.open(link.game,machine)
      }
    }else link.use=()=>visitRoom(link.index,link.arrive)
  }
  const {x,z}=inside.start
  const guide=index===10||index===32?ground.seats.find(s=>s.kind!=='スツール'):ground.seats.find(s=>s.z<z-2 && Math.abs(s.x)>1.5)
  if(guide && index!==33 && index!==40 && index!==hotelRoom && !inside.stay && !muted.has('文')){
    Object.assign(clerk,actor('文',[12,13,15,16,19,2][index%6],guide.x,guide.z,{npc:true,clerk:true,hidden:false,met:false,memory:null}))
    sitDown(clerk,guide)
    stepSeat(clerk,1)
  }
  keepers.enter(index,ground,inside.group)
  iwao.enter(index,ground,time)
  mona.enter(index,inside.machines?.[0]?.unit,time)
  if(arrive){
    moveDoor(arrive.x,arrive.z,arrive.dir,'inside')
    yaw=arrive.yaw
  }else moveDoor(x,z,inside.start.dir??(index===28?Math.PI:index===11?.2:0),'inside')
  if(!arrive && inside.start.yaw!=null)yaw=inside.start.yaw
  pitch=.29
  zoom=inside.zoom?.[camera.aspect<.8?1:0]??(camera.aspect<.8?6.8:7.7)
}
// The room of the keeper. Nothing in the town leads here; one comes by the list of places or by invitation.
// The model is fetched while one is still in the town. Then the page leaves the town for good and comes in
// again with its key, so that nobody is told more than that somebody has left (worker/keep.js).
let suite
async function toKeeperRoom(key){
  if(!playing || !key || keep.busy || inside?.keeper)return
  if(!onlineChat.online)return toast('いま、街につながっていません')
  if(seaside.busy)return toast('先に観覧車やピアノの利用を終えてください')
  if(cruise.busy)return toast('先に船を降りてください')
  panel(keepTitle,'<p id="keepLoading" role="status">部屋の用意をしています…</p>')
  keep.busy=true
  try{suite=await fetchRoom()}
  catch{return toast('部屋を読み込めませんでした。電波のよい所で、もう一度どうぞ')}
  finally{keep.busy=false}
  // Whoever has closed the sheet meanwhile does not want to go any more.
  if(!playing || !modal.open || !$('keepLoading'))return
  if(seaside.busy||cruise.busy||!onlineChat.veil(key)){modal.close();toast('部屋に入れませんでした')}
}
// Let in by the town: now the page may show the room. After a broken line one is still there.
function intoKeeperRoom(told){
  keep.welcome(told)
  modal.close()
  if(keepersRoom())return
  if(player.gallery)changeFloor(false)
  if(player.swim)dryLand()
  stopScope()
  const {x,z,yaw:a=player.dir}=entrance??player
  if(inside)closeInterior()
  entrance={x,z,yaw:a,name:keepTitle}
  inside=keeperRoom(scene,renderer,suite)
  ground=inside.ground
  neighborhoodAction.label='街へ戻る'
  neighborhoodAction.use=()=>leaveShop()
  inside.pc.hidden=told.role==='guest'
  inside.pc.use=keep.open
  inside.monitors.hidden=inside.pc.hidden
  inside.monitors.use=()=>games.open('eye',{free:true})
  inside.outside.use=()=>games.open('eye',{free:true,sky:true,plain:keep.role==='guest'})
  outside.visible=false
  inside.group.visible=true
  const step=({x,z,dir})=>{moveDoor(x,z,dir,'inside');yaw=dir+Math.PI;pitch=.2;zoom=inside.zoom[camera.aspect<.8?1:0]}
  for(const link of inside.everyLink)link.use=()=>link.act({step})
  step(inside.start)
}
function outOfKeeperRoom(code){
  modal.close()
  stopEye()
  if(inside?.keeper)leaveShop()
  keep.barred(code)
}
// To any place of the town at once, and beside whoever stands there: for the keeper, and for whoever was called.
function travel(to){
  stopEye()
  if(seaside.busy){toast('先に観覧車やピアノの利用を終えてください');return false}
  if(cruise.busy){toast('先に船を降りてください');return false}
  if(busyTable()){toast('先に、いまの遊びを終えてください');return false}
  const n=/^door(\d+)$/.exec(to.room)?.[1],door=n<60&&world.doors[n]
  if(n!==undefined&&!(n>=60?rooms[n-60]:door)){toast('入口が見つかりません');return false}
  modal.close()
  if(player.gallery)changeFloor(false)
  stopScope()
  if(n!==undefined){
    if(inside?.keeper||place!==to.room){
      if(n>=60)visitRoom(n-60)
      else{if(inside)closeInterior();enterShop(door)}
    }
  }else if(inside)closeInterior()
  const room=n===undefined?roomAt(to.x,to.z):'inside',point=visitPoint({...to,room},ground,[...npcs,...onlineChat.nearby()])??free(to)
  if(point){
    moveDoor(point.x,point.z,point.yaw,room==='inside'?room:roomAt(point.x,point.z))
    player.under=!!point.under
    player.dir=point.yaw+Math.PI
  }
}
// The nearest place where one can stand, if there is no room right beside it.
function free({x,z,under}){
  for(let r=0;r<34;r+=.6)for(let i=0;i<(r?Math.ceil(r*6):1);i++){
    const a=i/Math.ceil(r*6||1)*Math.PI*2,p={x:x+r*Math.sin(a),z:z+r*Math.cos(a)}
    if(ground.can(p.x,p.z,.32,under))return{...p,yaw:a,under:!!under&&r<2}
  }
}
// The hotel has a door to the drive, one to the terrace and one to the garden.
function leaveHotel(way){
  const {at:[u,v],out}=hotelExits[way],{x,z}=fromHotel(u,v),dir=outOfHotel(Math.PI/2-out)
  closeInterior()
  moveDoor(x,z,dir,roomAt(x,z))
}
// Down from a guest room, out of the lift.
const toHotelLobby=()=>visitRoom(hotelRoom,intoHotel.lift)
// Out of a film room, into the lobby before its door.
function toLobby(shows){
  const door=world.doors.find(d=>d.name==='星空シネマ')
  closeInterior()
  enterShop(door)
  const gate=inside.gates?.[shows]
  if(gate){moveDoor(gate.x,gate.z,gate.dir,'inside');yaw=gate.dir;pitch=.27;zoom=inside.zoom[camera.aspect<.8?1:0]}
}
// Through the hatch of the bar and out on its roof.
function climbOut(){
  const {x,z,dir}=roofTop
  closeInterior()
  moveDoor(x,z,dir,roomAt(x,z))
  yaw=dir+Math.PI
  pitch=.3
  zoom=7.6
}
// Up or down a ladder within the same room.
function climb({x,z,dir}){
  moveDoor(x,z,dir,'inside')
  yaw=dir+Math.PI
  pitch=.24
}
function takeFlight(){
  const {x,z}=ground.flight
  setPath(ground.route(player,{x,z:z-stationLength-.36}))
}
function exitFlight(f){
  // The two gates face opposite ways. Finish on the other side of the reader.
  visitRoom(f.to)
  const other=stationGate[f.to]
  Object.assign(player,{x:other.x,z:other.z+(other.out??3.72),dir:0})
  if(f.to===15)hideout.arrive()
  // In the narrow rooms there is no space behind the back: seen from the side, or from the front.
  yaw=f.to===15?0:f.to===34?2.05:Math.PI
  pitch=.212
  zoom=4.26
}
function takeStairs(dest){
  const o=ground.stair,down=o===upper
  const d=down?Math.min(dest,landing+.45):Math.max(dest,landing-.45)
  const route=ground.route(player,{x:o.x,z:o.z-d})
  if(route.length)route.at(-1).stairs=dest
  setPath(route)
}
const metroAction={label:'地下街へ降りる',use:()=>takeStairs(stairLength+1)}
const ascend={label:'階段を上がる',use:()=>takeStairs(-1.1)}
function crossLanding(from){
  const down=from===upper,to=down?lower:upper
  const dx=player.x-from.x,d=from.z-player.z
  cut = true
  const view=yaw,dir=player.dir,heldKeys=[...keyboard],thumb=fingers?.keep(),dest=path.at(-1)?.stairs
  if(down)visitRoom(28)
  else leaveShop()
  Object.assign(player,{x:to.x+dx,z:to.z-d,dir,action:'walk'})
  yaw=view
  for(const key of heldKeys)keyboard.add(key)
  fingers?.resume(thumb)
  if(dest!=null)setPath(ground.route(player,{x:to.x,z:to.z-dest}))
  canvas.animate?.([{opacity:.23},{opacity:1}],{duration:215,easing:'ease-out'})
}
const neighborhoodAction={label:'地上へ戻る',use:()=>leaveShop()}
let riding=null,waterView=0
const pierReturn=()=>player.x>34&&player.z<=28&&player.z>=16
// ---- The pool of the hotel. The view stays as it is when one gets in or out.
const bathing=()=>!!player.swim&&inPool(player.x,player.z,.1)
function intoView(x,z,dir){
  const view=[yaw,pitch,zoom]
  moveDoor(x,z,dir,'sea');[yaw,pitch,zoom]=view
  cut=false
}
function enterPool(point){
  if(player.gear===1)return toast('ボードは海で使ってください',true)
  const at=poolPoint(player.x,player.z)
  intoView(at.x,at.z,Math.atan2(at.x-player.x,at.z-player.z))
  player.swim=1
  if(point)setPath(poolRoute(at,point))
  toast(player.gear?'浮き輪でぷかぷか':'タップ・矢印で泳ぐ',true)
}
const deckBy=(x,z)=>poolExits(x,z).find(p=>world.can(p.x,p.z,.3))??poolExits(x,z).at(-1)
function leavePool(goal){
  const a=deckBy(player.x,player.z)
  intoView(a.x,a.z,Math.atan2(a.x-player.x,a.z-player.z))
  if(goal&&world.can(goal.x,goal.z))setPath(ground.route(player,goal))
}
const swimIn={label:'プールに入る',use:()=>enterPool()}
const climbOff={label:'プールから上がる',use:()=>leavePool()}
const byPool=()=>player.room==='sea'&&!inside&&!player.seat&&!player.ticket&&!player.activity&&!player.bike&&player.gear!==1&&poolside(player.x,player.z)<1.25
// Where a tap meets the water of the pool, or the deck beside it.
const poolTap=()=>{
  const {origin:o,direction:v}=ray.ray
  return v.y<-.015?o.clone().addScaledVector(v,(.1-o.y)/v.y):null
}
function dryLand(){
  if(bathing())return leavePool()
  if(atIslandShore(player)){
    if(player.gear){player.stored=player.gear===2?1:player.gear;player.gear=undefined}
    riding=null
    ring.visible=false
    moveDoor(55,-15.55,0,'island')
    toast('灯台に上陸。桟橋から船で港へ戻れます'+(player.stored?' ・ 道具はロッカーへ':'') ,true)
    return
  }
  const a=player.z>28&&player.z<72.4?{x:strandAt(player.z)-.82,z:player.z}:landings[+pierReturn()]
  if(player.gear===2)player.gear=1
  riding=null
  moveDoor(a.x,a.z,-half,'sea')
}
$('dry').onclick=dryLand
$('bikeBell').onclick=()=>cycle.bell()
$('bikeOff').onclick=()=>{if(!cycle.rides)return;path=[];cycle.off('自転車をここに置きました。しばらくのあいだ、また乗れます')}
$('bikeOther').onclick=()=>cycle.other(nearest)?.use()
$('rideYes').onclick=()=>cycle.answer(true)
$('rideNo').onclick=()=>cycle.answer(false)
$('gearReturn').onclick=()=>{
  if(player.swim || player.gear===2)return
  const name=player.gear===3?'浮き輪':'ボード'
  player.gear=undefined
  toast(name+'を返却しました',true)
  locateDoor()
}
function enterSea(point){
  const a=embark(player)
  if(!a)return
  const board=player.gear===1
  if(board && (player.z<28 || player.z>41.5 || player.x>35))return toast('ボードは海の家の前の広い浜から出そう',true)
  const z=board?T.MathUtils.clamp(player.z,30,39):a===landings[0]?player.z:a.waterZ
  const x=board?strandAt(z)+1.47:a===landings[0]?strandAt(z)+1.94:a.waterX
  moveDoor(x,z,-half,'sea')
  player.swim=1
  if(board){
    setPath([{x:49.6,z}]);toast('沖へパドル中 ・ 左右で向きを調整',true)
  }else{
    if(point)setPath([point])
    toast(player.gear?'浮き輪で海さんぽ':'タップ・矢印で泳ぐ　Eで潜る',true)
  }
}
const enterWater={label:'海に入る',use:()=>enterSea()}
const rideWave={label:'波に乗る',use(){
  if(player.x<38.3||player.z<29||player.z>42){
    if(player.z<28)return toast('南の浜から海に入ろう')
    return setPath([{x:49.6,z:33.5}])
  }
  const wave=ride(player.x,player.dir,programs.now()/1000)
  if(!wave)return toast('次の白波で乗ろう',true)
  riding=wave;player.gear=2;path=[];yaw=half;pitch=.23
}}
function endRide(){
  player.gear=1;riding=null
  toast('もう一度、波を待とう',true)
}
const floatOff={label:'波乗りをやめる',use:endRide}
const leaveRing={label:'浮き輪を返す',use:()=>{player.gear=undefined}}
const dive={label:'潜る',use(){player.swim=2;$('toast').hidden=true;pitch=.09;path=[];ring.visible=false}}
const surface={label:'浮上する',use(){player.swim=1;pitch=.19;path=[];ring.visible=false}}
let scope=null
function stopScope(){
  if(!scope)return
  camera.fov=scope.fov
  camera.scope=false
  camera.updateProjectionMatrix()
  scope=null
  $('scopeControls').hidden=true
}
function aimShow(){
  if(player.gallery)return gallery.aim('fire')
  const hill=player.room==='hill'
  const scale=hill?(camera.aspect<.8?42:31):camera.aspect<.8?66:54 // Degrees of vertical field of view.
  scope={fov:camera.fov,scale,a:0,e:0,up:0}
  // The ferry and the wheel move on, and nothing stands in front of them.
  if(!player.ticket&&!player.activity){
    scope.from=standIn(player)
    scope.up=riseFor(world,scopeEye())
  }
  path=[]
  ring.visible=false
  $('scopeControls').hidden=false
}
function scopeEye(){
  const p=scope.from||player.seat||player
  const wheel=player.activity?.kind==='wheel' && p.slot?.ride
  const steps=p.x>=30 && p.x<34.1 && p.z>=1.24 && p.z<=5.38
  // Sight along the seaward edge of the gondola, not through its roof.
  const x=wheel?39.36:player.room==='hill'?Math.max(p.x,21.15):p.x
  const z=steps?Math.max(4.54,p.z):p.z
  const y=(player.seat||scope.from?height(p.x,p.z):floorOf(p))+(p.y||0)+(wheel?1.1:1.67)+scope.up
  return {x,y,z}
}
function scopeView(){
  const {x,y,z}=scopeEye()
  const dx=burst.x-x,dz=burst.z-z
  const a=Math.atan2(dx,dz)+scope.a
  const e=T.MathUtils.clamp(Math.atan2(burst.y-y,Math.hypot(dx,dz))+scope.e,-1.36,1.36)
  camera.scope=true
  // Widen the view as the ferry passes beneath the launch, keeping manual zoom.
  const shipScale=player.ticket?2*Math.atan2(9.15,camera.aspect*Math.hypot(dx,dz,burst.y-y))*180/Math.PI:0
  const fov=Math.min(113,scope.scale+Math.max(0,shipScale-(camera.aspect<.8?66:54)))
  if(camera.fov!==fov){
    camera.fov=fov
    camera.updateProjectionMatrix()
  }
  camera.position.set(x,y,z)
  camera.lookAt(x+Math.sin(a),y+Math.tan(e),z+Math.cos(a))
  camera.updateMatrixWorld()
}
const telescope={label:'望遠鏡をのぞく',use:aimShow}
$('showAlert').onclick=aimShow
$('scopeExit').onclick=stopScope
$('scopeIn').onclick=()=>{if(scope)scope.scale=Math.max(12,scope.scale-6)}
$('scopeOut').onclick=()=>{if(scope)scope.scale=Math.min(70,scope.scale+6)}
const intoBath={label:'湯船に入る',use:()=>sitButton.click()}
const outOfBath={label:'湯船から上がる',use:()=>sitButton.click()}
const poseSpot={label:'記念撮影・ポーズ',use:()=>$('photo').click()}
const stepsDown={label:'階段を下りる',use:takeFlight}
function locateDoor() {
  const tower = player.gallery ? downstairs : atLighthouseDoor(player) ? upstairs : null
  let link,nearestDistance=1.53
  if(inside?.links)for(const door of inside.links){
    const distance=Math.hypot(player.x-door.x,player.z-door.z)
    if(distance<nearestDistance){nearestDistance=distance;link=door}
  }
  const flight=ground.flight
  if(flight && Math.abs(player.x-flight.x)<(flight.w??1.29) && player.z<flight.z+(flight.w?.95:1.57))
    link=inside.links.find(a=>a.index===flight.to)??stepsDown
  const metro=!inside && Math.abs(player.x-upper.x)<1.2 && player.z>upper.z-4.5 && player.z<upper.z+2.2
  const swim=player.swim===2?surface:player.swim?
    bathing()?climbOff:(player.gear===1?rideWave:player.gear===2?floatOff:player.gear===3?leaveRing:dive):rod.active() ? null : beachAction() || combing.context() || (embark(player)?enterWater:byPool()?swimIn:null)
  if(swim===rideWave){
    const gap=waveGap(player.x,programs.now()/1000)
    const text=player.x<38.3||player.z<29||player.z>42?'沖へ漕ぐ':gap<3.3||gap>13.7?'今！ 波に乗る':'白波まで '+Math.ceil((13.7-gap)/3.4)+'秒'
    if(rideWave.label!==text){rideWave.label=text;nearest=null}
  }
  $('wheelView').hidden = !(player.activity?.kind==='wheel' && player.seat?.slot.ride)
  $('dry').hidden=!player.swim||swim===climbOff
  if(player.swim){
    const label=atIslandShore(player)?'灯台に上陸する':pierReturn()?'桟橋へ戻る':'砂浜へ戻る'
    if($('dry').textContent!==label)$('dry').textContent=label
  }
  const cartridge=!inside&&hideout.context()
  const bath=inside && (entrance?.name==='日和湯' || inside.stay) && (isBath(player.seat?.slot) || isBath(nearbySeat(ground,player,seatNeighbors()).slot))
  const d = bath?(player.seat?outOfBath:intoBath):atHand(player,{found:cartridge,telescope,pose:poseSpot,shore:swim}) || (inside ? link || (ground.stair ? ascend : inside.plan ? neighborhoodAction : entrance) : metro ? metroAction : hidden.context() || cruise.context(keeper, tower) || seaside.context() || world.doorAt(player)
    || matches.nearby() || shogi.nearby() || cycle.context() || street.vendorAt(world) || (cats.nearby(player) ? petCat : null) || street.context() || notices.nearby())
  const status=inside?'':cruise.status() || (player.room==='sea'&&player.gear&&!player.ticket&&!player.activity?
    (player.gear===3?'浮き輪':'サーフボード')+' 貸出中'+(player.swim?' ・ 浜に戻って返却':''):'')
  const ret=$('gearReturn')
  ret.hidden=!player.gear||!!player.swim||player.room!=='sea'||!!player.ticket||!!player.activity
  const gearLabel=player.gear===3?'浮き輪を返す':'ボードを返す'
  if(!ret.hidden&&ret.textContent!==gearLabel)ret.textContent=gearLabel
  $('bikeBell').hidden=!player.bike
  $('bikeOff').hidden=!cycle.rides
  // Two kinds of bicycle at a rack: the nearer one on the large button, the other one beside it. There too
  // when a bicycle stands by something else that the large button is for.
  const kind=!inside ? cycle.other(d) : null, guest=cycle.asked()
  $('bikeOther').hidden=!kind
  if(kind && $('bikeOther').textContent!==kind.label)$('bikeOther').textContent=kind.label
  $('rideYes').hidden=$('rideNo').hidden=!guest
  if(guest && $('rideYes').textContent!==guest.name+' さんを乗せる')$('rideYes').textContent=guest.name+' さんを乗せる'
  const playingShop=shopsUI.update(inside?inside.counter?inside.counter(player.x,player.z):shopKey(entrance.name):'',!!inside?.plan || !!link)
  const found = inside && buyers.find(b => b.room === place), buys = found?.kind === 'craft' && !ownPurse?.crafts.length ? null : found, shoots = place === 'door4', makes = !!inside && place === benchRoom, stop = inside && street.favor.here() !== undefined, asks = !metro && !player.swim && !player.activity && street.asks(inside && entrance?.name), waits = stop || asks && asks !== d
  const waiting = stop ? '頼まれものを受け取る' : asks?.label
  if (waits && favorHere.textContent !== waiting) favorHere.textContent = waiting
  if (favorHere.hidden === !!waits) favorHere.hidden = !waits
  if (ordersHere.hidden === shoots) ordersHere.hidden = !shoots
  if (craftHere.hidden === makes) craftHere.hidden = !makes
  if (sellHere.hidden === !!buys) sellHere.hidden = !buys
  if (buys) { const text = { fish: '魚を売る', drift: '拾ったものを売る', craft: '小物を売る' }[buys.kind]; if (sellHere.textContent !== text) sellHere.textContent = text }
  $('facility').hidden=!d && !status && $('pianoStatus').hidden && ret.hidden && !playingShop && !(inside?.stars && stars.dark()) && !rod.near() && !buys && !waits && !shoots && !fire.near() && !cycle.rides && !kind
  if ($('voyageStatus').textContent!==status) $('voyageStatus').textContent=status
  $('voyageStatus').hidden=!status
  $('returnNow').hidden=player.room!=='island' || !d || d.label==='すぐ港へ戻る'
  if (d === nearest) return
  nearest = d
  $('door').hidden = !d
  $('door').classList.toggle('boat', !!d?.boat)
  $('door').classList.toggle('exit', !!inside)
  if (d) $('door').textContent = (d.label || (inside ? '外に出る' : d.name + ' に入る')) + (d.boat ? '' : '　E')
}
function moveDoor(x, z, dir, where) {
  shopsUI.reset()
  stopScope()
  player.gesture = null
  player.seat = null
  path = []
  keyboard.clear()
  nearest = null
  $('door').hidden = true
  player.swim=undefined
  Object.assign(player, { x, z, dir, room: where, action: 'idle', under: false })
  yaw = dir
  cut = true
  pitch = inside?.screen ? 0.18 : inside?.dispose ? .266 : inside ? 0.216 : 0.21
  zoom = inside?.screen && camera.aspect < 0.8 ? 6.55 : inside?.dispose ? 7.15 : inside ? 5.7 : 8.23
  updateZone()
  chat.clear()
  renderer.shadowMap.needsUpdate = true
}
function closeInterior() {
  const wasHidden = inside.keeper
  takeDown()
  entrance = null
  clerk.seat = null
  clerk.action = "idle"
  clerk.hidden = visitor.hidden = true
  keepers.leave()
  iwao.leave()
  mona.leave()
  film.close()
  sing.left()
  stars.leave()
  for (const p of [clerk, visitor]) {
    lives.get(p)?.stop()
    lives.delete(p)
  }
  // Whatever way one leaves that room, the town sees somebody arrive.
  if (wasHidden) { keep.left(); onlineChat.unveil() }
}
function leaveShop() {
  const {x,z,yaw:a}=entrance
  closeInterior()
  moveDoor(x, z, a, roomAt(x, z))
  player.dir = a
}
$('door').onclick = () => {
  if(inside && nearest?.use)return nearest.use()
  if (inside) {
    leaveShop()
    return
  }
  if (!nearest) return
  if (nearest.use) return nearest.use()
  if(nearest.index!=null)return visitRoom(nearest.index)
  // As in the original, the bureau's street door opens straight into its mats.
  if(wings[nearest.name]===2)return visitRoom(2)
  enterShop(nearest)
}
function shopRoom(door) {
  const kind = category(door.name)
  if (shopKey(door.name)==='星空シネマ') return cinemaHall(scene,{room:i=>visitRoom(cinemaFirst+i),table:()=>filmTable(panel,film.broken,i=>visitRoom(cinemaFirst+i))})
  if (kind!=='studio' && shops[shopKey(door.name)]) return merchant(scene,door.name)
  if (!interiors.has(kind)) interiors.set(kind, room(scene, kind))
  return interiors.get(kind)
}
function enterShop(door) {
  entrance = door
  const kind = category(entrance.name)
  inside=shopRoom(door)
  const wing=wings[entrance.name]
  if(wing!=null)inside.links=[{x:5.08,z:-91.14,index:wing,label:'スタジオ棟へ',use:()=>visitRoom(wing)}]
  if(inside.stars)stars.enter(inside.stars)
  ground = inside.ground
  outside.visible = false
  inside.group.visible = true
  const name =
    kind === 'studio'
      ? 'ひびき'
      : entrance.name === '交番'
        ? '巡'
        : kind === 'office'
          ? '文'
          : kind === 'bar' || kind === 'cafe'
            ? 'マスター'
            : 'ほたる'
  Object.assign(clerk, {
    x:inside.host?.x??.69,z:inside.host?.z??-90.33,
    ...(inside.host?.dir!=null?{dir:inside.host.dir}:{}),
    name,
    avatar: indoorAvatar(name),
    hidden: muted.has(name),
    wait: 0,
    memory: null,
    met: false,
  })
  const visit = visits[name]
  Object.assign(visitor, actor(visit[0], indoorAvatar(visit[0]), -1, -87.2), {
    visit,
    hidden: !ai.enabled || muted.has(visit[0]),
    met: false,
    memory: null,
    dir: Math.PI,
    wait: 0,
  })
  // A raised platform is closed to walkers, but its keeper belongs up there.
  for(const guest of ground.platformHeight?[visitor]:[clerk,visitor]){
    if(!ground.can(guest.x,guest.z,.29)){
      const point=ground.route({x:0,z:-86.45},guest).at(-1)
      if(point)Object.assign(guest,{x:point.x,z:point.z})
    }
  }
  moveDoor(0, inside.start?.z ?? -86.45, 0, 'inside')
  if(inside.gates){pitch=.27;zoom=inside.zoom[camera.aspect<.8?1:0]}
  if (inside.prints) studio.hang(inside.prints)
  if(inside.shop){pitch=.34;zoom=camera.aspect<.8?8.75:6.45}
}
$('gesture').onclick = () => {
  gestureMenu(panel, express)
  street.menu()
}
function express(id) {
  modal.close()
  path = []
  if (player.action === 'walk') player.action = 'idle'
  if (!perform(player, id, time)) return toast(player.action === 'dance' || player.seat?.slot.recline
    ? '踊りや寝そべりを終えてから使えます' : '少し間を空けてください')
  onlineChat.gesture(id)
  if (player.gallery) return toast(gestures[id].join('　'),true)
  if (id === 'pet') {
    const cat = cats.nearby(player)
    if (cat) {
      cat.happy = time + 2.2
      hidden.stroked(cat)
      player.dir = Math.atan2(cat.x-player.x, cat.z-player.z)
      cat.dir=player.dir+Math.PI
    }
    return
  }
  if (!['wave', 'bow', 'clap', 'peace'].includes(id)) return
  const distance = n => Math.hypot(player.x-n.x,player.z-n.z)
  const p = npcs.filter(n => !n.dj && !n.hidden && !n.outing && n.room === player.room &&
    ['idle','walk'].includes(n.action) && !spectators.has(n) && !n.life?.inConversation &&
    distance(n) < (id === 'peace' ? 6 : 4.5)).sort((a,b) => distance(a)-distance(b))[0]
  if (p && (id === 'peace' || Math.random() < (p.name === 'しずく' ? .25 : .7)) && !(time < p.nextGesture)) {
    p.action = 'idle'
    perform(p, id, time + .42)
    p.dir = Math.atan2(player.x - p.x, player.z - p.z)
    p.wait = Math.max(p.wait || 0, time + 2)
  }
}
const running = hurdleRun(arena, { player, clock: () => time, busy: () => !!inside || modal.open || photo.active() })
const recitals = pierRecital({ root: outside, player, music, toast, busy: () => modal.open || photo.active(), listeners: () => pierCrowd.members,
  positions: p => { const v = visuals[actors.indexOf(p)]; return v && !p.hidden ? v.mesh.position : null },
  fly: (from, to, poi, at) => passing.give(from, to, poi, at), cheer: at => pierCrowd.cheer(at), pay: r => ownPurse.work('piano', r), walletReady: () => !!ownPurse?.online })
const clap = clapButton({ unit: () => sing.clapping(), clock: () => time, busy: () => modal.open || photo.active() })
arena.onFinish = race => { const t = paidFor('hurdles', race); return t && '　' + t }
// After the signal the runner keeps to the lane; the visitor only has to leap.
arena.onStart = lane => { path = [{ x: finishLine - 1.6, z: laneAt(lane) }] }
const actions = { KeyE: 'door', KeyG: 'gesture', Space: 'dance', KeyV: 'style', KeyC: 'sit', KeyM: 'rooms', KeyH: 'help', KeyP: 'photo', KeyB: 'bikeBell', KeyX: 'bikeOff' }
window.addEventListener('keydown', (e) => {
  if (e.isComposing || modal.open) return
  if (photo.active()) return photo.key(e)
  if (e.target.closest?.('#station')) return
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range') {
    if (e.code === 'Escape') {
      e.target.value = ''
      e.target.blur()
    }
    if (e.target === $('nickname') && e.key === 'Enter') {
      e.preventDefault()
      enter()
      e.target.blur()
    }
    return
  }
  if (!playing) {
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') enter()
    return
  }
  if (e.target.tagName === 'SELECT' || (e.target === $('radioVolume') && e.code.startsWith('Arrow'))) return
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && !games.active()) {
    e.preventDefault()
    if ($('log').hidden) $('fold').click()
    if ($('townPanel').hidden) $('msg').focus()
    else if (!$('townForm').hidden) $('townText').focus()
    keyboard.clear()
    path = []
    return
  }
  if (matches.active()) {
    if (e.code === 'Escape') matches.stop()
    return
  }
  if (shogi.active()) {
    if (e.code === 'Escape') shogi.stop()
    return
  }
  if (games.active()) return games.key(e)
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if(scope && (e.code==='Escape'||e.code==='KeyE')){
    e.preventDefault()
    if(!e.repeat)stopScope()
    return
  }
  if (stars.key(e)) return
  if (rod.key(e) || fire.key(e)) return
  if (e.code === 'Space' && recitals.ready()) {
    e.preventDefault()
    if (!e.repeat) recitals.tap()
    return
  }
  if (e.code === 'Space' && clap.ready()) {
    e.preventDefault()
    if (!e.repeat) clap.tap()
    return
  }
  if (e.code === 'Space' && running.ready()) {
    e.preventDefault()
    if (!e.repeat) running.jump()
    return
  }
  if (e.code in actions) {
    if (e.target.tagName === 'BUTTON' && e.code === 'Space' && e.target.matches(':focus-visible')) return
    e.preventDefault()
    if (e.repeat) return
    if (e.code === 'KeyE' && $('door').hidden) return corners.look()
    $(actions[e.code]).click()
    return
  }
  if (e.code === 'Escape') {
    if (player.gallery) changeFloor(false)
    path = []
    document.activeElement.blur()
  }
  if (e.code.startsWith('Arrow')) e.preventDefault()
  keyboard.add(e.code)
})
document.addEventListener('click', (e) => {
  if (e.detail > 0) e.target.closest('button')?.blur()
})
window.addEventListener('keyup', (e) => keyboard.delete(e.code))
window.addEventListener('blur', () => {
  keyboard.clear()
  drag = null
})
const ray = new T.Raycaster()
const ring = new T.Mesh(
  new T.RingGeometry(0.257, 0.337, 32),
  new T.MeshBasicMaterial({ color: 0xffdb8c, side: T.DoubleSide }),
)
ring.rotation.x = -half
scene.add(ring)
function aim(x, y) {
  ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, (-y / innerHeight) * 2 + 1), camera)
  return player.room === 'hill' ? shore.radio.hitDistance(ray.ray) : Infinity
}
// Just inside a door the lens stands in the doorway, or behind it: then the finger means the floor beyond, not the door.
const tapped=(link,{direction:v})=>!link.box.containsPoint(camera.position)&&
  (!(link.out||link.wall)||v.x*Math.sin(link.dir)+v.z*Math.cos(link.dir)>.02)
function clickWalk(x, y) {
  if(scope||stars.looking()||running.racing())return
  if(rod.active()){if(rod.held())rod.press();return}
  if (player.gallery || busyTable() || seaside.busy || cruise.busy) return
  const radioDistance = aim(x, y)
  if(bathing()){
    const at=poolTap()
    if(!at)return
    // A tap on the deck: out of the water and on to that place.
    if(poolside(at.x,at.z)>.5&&world.can(at.x,at.z))return leavePool(at)
    setPath(poolRoute(player,poolPoint(at.x,at.z)));ring.position.y=.16;return
  }
  if(player.swim){
    if(player.gear===2 && riding){riding.steer=T.MathUtils.clamp((.5-x/innerWidth)*2,-.72,.72);return}
    if(atIslandShore(player)&&ray.ray.intersectsBox(new T.Box3(new T.Vector3(53,-.64,-21),new T.Vector3(57,.3,-13.56))))return dryLand()
    const dx=x/innerWidth-.5, dz=y/innerHeight-.54
    const pt=swimPoint(player.x+8*(dx*Math.cos(yaw)+dz*Math.sin(yaw)),player.z+8*(dz*Math.cos(yaw)-dx*Math.sin(yaw)))
    setPath([pt]);ring.position.y=swimY(player.swim,pt.x,pt.z)+.72;return
  }
  const washed=combing.tap(ray.ray)
  if(washed){
    path=[]
    keyboard.clear()
    if(washed.near)return washed.use()
    const route=world.route(player,{x:washed.x,z:washed.z})
    if(route.length){route.at(-1).link=washed;return setPath(route)}
  }
  // Something that lies on the ground: a tap on it walks there and picks it up.
  const lying=!inside&&!player.swim&&hideout.touch(ray.ray,camera.position)
  if(lying&&world.obstruct(camera.position,new T.Vector3(lying.x,lying.y,lying.z),.01)>.94){
    path=[]
    keyboard.clear()
    if(lying.near)return lying.use()
    const route=world.route(player,{x:lying.x,z:lying.z})
    if(route.length){route.at(-1).link=lying;return setPath(route)}
  }
  if (hideout.tap(ray.ray)) {
    path = []
    keyboard.clear()
    return
  }
  let seat = pickSeat(ground, ray.ray)
  if (corners.tap(ray.ray, Infinity, true)) {
    path = []
    keyboard.clear()
    return
  }
  // A machine or a counter is walked up to and used with a single tap.
  const spot=new T.Vector3()
  let goal,reach=inside?.machines?.some(m=>m.seat===seat?.slot)?Infinity:seat?.distance??Infinity
  for(const link of inside?.links||[])if(link.box&&tapped(link,ray.ray)&&ray.ray.intersectBox(link.box,spot)&&camera.position.distanceTo(spot)<reach){
    reach=camera.position.distanceTo(spot);goal=link
  }
  if(goal){
    if(Math.hypot(goal.x-player.x,goal.z-player.z)<1.2)return goal.use()
    const route=ground.route(player,{x:goal.x,z:goal.z})
    if(route.length)route.at(-1).link=goal
    return setPath(route)
  }
  const keys=Object.values(pianos).find(a=>a.room===player.room)
  if(keys&&!inside&&!player.swim){
    const stool=ray.ray.intersectBox(new T.Box3(new T.Vector3(keys.x-.35,keys.y-.51,keys.z-.5),
      new T.Vector3(keys.x+.31,keys.y+.13,keys.z+.5)),new T.Vector3())
    if(stool && (!seat || camera.position.distanceTo(stool)<seat.distance)){
      if(pianoNear(player))return seaside.context()?.use()
      const route=world.route(player,{x:keys.x-.94,z:keys.z})
      if(route.length)route.at(-1).keys=true
      return setPath(route)
    }
    if(seat?.slot.kind==='カフェテラス' && pianoNear(player))seat=null
  }
  // A distant bench silhouette can cover the whole tip of the pier on a phone.
  if (seat && player.room === 'sea' &&
    Math.hypot(player.x - seat.slot.center.x, player.z - seat.slot.center.z) > 18) seat = null
  if (!inside && matches.click(ray.ray, Math.min(radioDistance,seat?.distance ?? Infinity))) return
  if (!inside && shogi.click(ray.ray, Math.min(radioDistance,seat?.distance ?? Infinity))) return
  if (!inside && notices.click(ray.ray, ground, Math.min(radioDistance,seat?.distance ?? Infinity))) return
  const clicked = ray
    .intersectObjects(
      visuals
        .slice(1)
        .map((v) => v.mesh)
        .filter((m) => m.visible),
      false,
    )
    .find((a) => a.uv.x > 0.12 && a.uv.x < 0.88)
  if (clicked && clicked.distance < Math.min(radioDistance, seat?.distance ?? Infinity)) {
    const p = actors[visuals.findIndex((v) => v.mesh === clicked.object)]
    if(p===sodaSeller || p===beachSeller || p.keeper || p.stall!==undefined && player.room===p.room)return chooseNPC(p)
    // A distant resident in a narrow street must not swallow a tap on the path beyond.
    if (!p.hidden && p.room==='sea' && p.room===player.room && !seat) {
      const goal=p.seat || p.life?.seat || p
      const approach=ground.route(player,goal)
      if(approach.length) { setPath(approach);toast('名前を押すと話せます',true) }
      else toast('ここへは移動できません')
      return
    }
    if (!p.hidden && canTalkTo(p) && ground.obstruct(camera.position, clicked.point, 0.01) > 0.94) {
      chooseNPC(p)
      return
    }
  }
  if (corners.tap(ray.ray, Math.min(radioDistance, seat?.distance ?? Infinity))) {
    path = []
    keyboard.clear()
    return
  }
  if (!inside) {
    const hit = new T.Vector3()
    for (const vendor of world.vendors) {
      if (!ray.ray.intersectBox(vendor.bounds,hit) || camera.position.distanceTo(hit) > (seat?.distance ?? radioDistance)
        || world.obstruct(camera.position,hit,.01) < .94) continue
      if (Math.hypot(vendor.x-player.x,vendor.z-player.z) < 2.1) return street.vending()
      const route = world.route(player, { ...vendor.front, vendor:true })
      if (route.at(-1)?.vendor) setPath(route)
      else toast('自販機にもう少し近づいてください')
      return
    }
  }
  const stand = !inside && !player.swim && cycle.tap(ray.ray, camera.position)
  if (stand && Math.hypot(camera.position.x - stand.x, camera.position.z - stand.z) < (seat?.distance ?? radioDistance) + 2) {
    if (stand.near) return stand.use()
    const route = world.route(player, { x: stand.x, z: stand.z })
    if (route.length) { route.at(-1).link = stand; return setPath(route) }
  }
  if (seat && seat.distance < radioDistance) {
    const only = walksUp(seat.slot, player, path.length > 0 || keyboard.size > 0)
    path = []
    keyboard.clear()
    const result = seatRoute(ground, seat.slot, player, seatNeighbors())
    if (result.error) return toast(result.error)
    if (only) delete result.route.at(-1).sit
    setPath(result.route)
    return
  }
  if (Number.isFinite(radioDistance)) {
    path = []
    toggleRadio()
    return
  }
  const record = inside?.screen && pickSleeve(ray.ray)
  if (record) {
    path = []
    broadcast.browse(record)
    return
  }
  if(ground.flight && player.z< -90 && Math.abs(player.x-ground.flight.x)<3.85 &&
      ray.ray.direction.z<0 && hitFlight(ray.ray,ground.flight))return takeFlight()
  if(ground.stair){
    const o=ground.stair,d=o.z-player.z
    const target=stairTarget(ray.ray,o)
    if(target && (inside ? player.z<o.z-landing && (d>stairLength-.35 || Math.abs(player.x)<1.21)
        : player.z>o.z-4.6 && Math.abs(player.x-o.x)<3.4 && d>-6.2)){
      const depth=o.z-target.z
      if(o===upper && (depth>=landing || d<0) || o===lower && depth<=landing)
        return takeStairs(o===upper?stairLength+1:-1.1)
      return setPath(ground.route(player,target))
    }
    if(d>0 && d<(o===upper?landing+.56:stairLength) && Math.abs(player.x-o.x)<1.21 &&
        Math.abs(ray.ray.direction.z)>.63 && y<innerHeight*.54)
      return ray.ray.direction.z<0?metroAction.use():ascend.use()
  }
  if(!inside && player.room==='sea' && !player.ticket && !player.seat && ray.ray.direction.y<-.015){
    const dst=ray.ray.at((-.56-ray.ray.origin.y)/ray.ray.direction.y,new T.Vector3())
    if(waterAt(dst.x,dst.z) && !world.can(dst.x,dst.z)){
      const z=Math.max(18,Math.min(71.5,dst.z))
      const entry=player.gear===1?landings[0]:dst.z>17||player.z>15&&player.x<35?{x:strandAt(z)-.86,z}:player.z< -26.5?{x:strandAt(-28)-.72,z:-28}:landings[1]
      const point=swimPoint(dst.x,dst.z)
      if(embark(player) && (player.gear!==1 || player.z>=28 && player.z<=41.5 && player.x<35))return enterSea(point)
      const route=ground.route(player,{...entry})
      if(route.length){route.at(-1).water=point;return setPath(route)}
    }
  }
  if(!inside && player.room==='sea' && !player.ticket && !player.bike){
    const at=poolTap()
    if(at&&poolside(at.x,at.z)===0){
      const to=poolPoint(at.x,at.z)
      if(byPool())return enterPool(to)
      const edge=deckBy(at.x,at.z),route=ground.route(player,{x:edge.x,z:edge.z})
      if(route.length){route.at(-1).link={use:()=>enterPool(to)};return setPath(route)}
    }
  }
  // A tap at eye level on a sliding door can miss the floor entirely.
  if(inside?.links && inside.plan?.i>=3 && inside.plan.i<=7){
    const {origin:o,direction:v}=ray.ray
    for(const door of inside.links){
      const sx=Math.sin(door.dir),sz=Math.cos(door.dir)
      const dot=v.x*sx+v.z*sz
      if(dot>=-.01)continue
      const t=((door.x-o.x)*sx+(door.z-o.z)*sz-.97)/dot
      if(t>0 && Math.abs(o.x+t*v.x-door.x+.97*sx)<1.24 &&
          Math.abs(o.z+t*v.z-door.z+.97*sz)<1.24 && o.y+t*v.y>0 && o.y+t*v.y<3.43)
        return setPath(ground.route(player,door))
    }
  }
  const raised=inside && (hitBalcony(ray.ray,ground.balcony) || ground.dais && hitDais(ray.ray,ground.dais) || ground.tiers && hitTiers(ray.ray,ground.tiers))
  const hit = raised ? {point:raised} : ray.intersectObjects(inside ? [inside.floor] : floors, false)[0]
  if (!hit) return toast('歩ける場所を選んでください',true)
  const entrances=inside?inside.links:hit.point.z< -37?ground.doors:null
  if(entrances){
    let best=1.91,target
    for(const door of entrances){
      const d=Math.hypot(door.x-hit.point.x,door.z-hit.point.z)
      if(d<best){target=door;best=d}
    }
    if(target)return setPath(ground.route(player,target))
  }
  if (!inside && hit.point.x>22 && hit.point.x<47) {
    const end=hit.point
    const front=ground.doors.find(d=>d.radius && Math.abs(end.z-d.z)<2.7 &&
      end.x>d.x-4.7 && end.x<d.x-.87 && player.x>=d.x-1)
    if(front) return setPath(ground.route(player,front))
    const through=ground.obstruct(camera.position,end,.015,true)
    const target=through<.94?camera.position.clone().lerp(end,Math.max(0,through-.05)):end
    const destination=through<.94?{x:target.x,z:target.z}:end
    if (Math.abs(end.x-wheel.x)<2.5 && Math.abs(end.z-wheel.z)<4.8 && player.x<gate.x+.55) return setPath(ground.route(player,gate))
    const route=ground.route(player,destination)
    const last=route.at(-1)
    if (!last || Math.hypot(last.x-destination.x,last.z-destination.z)>1.45)
      return toast('そこへは進めません。通路を選んでください',true)
    let length=0, prev=player
    for(const point of route) { length+=Math.hypot(point.x-prev.x,point.z-prev.z);prev=point }
    if(length>Math.hypot(end.x-player.x,end.z-player.z)+7 && through<.94)
      return toast('建物の手前の道を選んでください',true)
    return setPath(route)
  }
  if(!inside && hit.point.y<2 && inTunnel(hit.point.x,hit.point.z))hit.point.under=true
  setPath(ground.route(player,hit.point))
}
function setPath(route) {
  if(!route.length) return toast('そこへは移動できません',true)
  path = route
  if (path.length) {
    const end = path.at(-1)
    ring.position.set(end.x, (indoorLevel(ground,end.x,end.z) ?? (ground.stair && stepY(ground.stair,end.x,end.z)) ?? floorOf(end)) + (roomAt(end.x, end.z) === 'club' ? 0.14 : 0.07), end.z)
  }
}
let drag
// On a phone: fingers of their own for walking and for looking (touch.js). Mouse and keys stay as they are.
const walksFree = () => playing && !modal.open && !scope && !stars.looking() && !player.gallery && !player.behind && !player.seat && player.action !== 'sit' && !cruise.busy && !seaside.busy && !rod.held() && !running.racing() && !photo.active() && !busyTable()
const stickView = phone ? stickOnScreen($('game')) : null
if (phone) fingers = createFingers({
  walks: () => stickView.on && walksFree(),
  closer: () => playing && !scope && !stars.looking() && !player.gallery && !busyTable(),
  look: lookAround,
  zoom(by) { if (!ownNow && !fixed.on) zoom = T.MathUtils.clamp(zoom * by, 3.6, 17) },
  tap(x, y) { if (playing) { clickWalk(x, y); openedOnRelease = modal.open } },
})
const byFinger = e => fingers && e.pointerType === 'touch'
function lookAround(dx, dy) {
  if (scope) {
    scope.a += dx * .0018
    scope.e = T.MathUtils.clamp(scope.e + dy * .0018, -.87, .9)
  } else if (stars.looking()) stars.drag(dx, dy)
  else if (player.gallery) {
    const speed = camera.fov * Math.PI / 180 / innerHeight
    gallery.turn(dx * speed, -dy * speed)
  } else if (fixed.on) {
    // The picture stands still.
  } else if (ownNow) {
    yaw -= dx * .006
    eyes.tilt(eyes.pitch + dy * .004)
  } else {
    yaw -= dx * .006
    pitch = T.MathUtils.clamp(pitch + dy * .004, player.swim === 2 ? -.72 : .06, .975)
  }
}
// A swipe from the very edge would turn the page back in the browser of an iPhone.
// Two fingers on the buttons or the chat must not enlarge the page itself (style.css; an iPhone asks for this as well).
if (phone) document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false })
if (phone) canvas.addEventListener('touchstart', e => { if (e.cancelable && e.touches[0].clientX < 30) e.preventDefault() }, { passive: false })
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointerdown = (e) => {
  if (!e.isPrimary && !byFinger(e) || matches.active() || shogi.active()) return
  if (games.active()) return e.isPrimary && games.click(e.clientX, e.clientY)
  $('sleeveTip').hidden = true
  document.activeElement.blur()
  canvas.setPointerCapture(e.pointerId)
  if (byFinger(e)) return fingers.down(e.pointerId, e.clientX, e.clientY, performance.now(), innerWidth)
  drag = { x: e.clientX, y: e.clientY, yaw, pitch, tilt: eyes.pitch, move: false }
}
canvas.onpointermove = (e) => {
  if (!drag && playing && (player.room === 'hill' || inside?.screen) && e.pointerType === 'mouse') {
    const radioHit = Number.isFinite(aim(e.clientX, e.clientY))
    const record = inside?.screen && pickSleeve(ray.ray)
    canvas.classList.toggle('radioTarget', radioHit || !!record)
    const tip = $('sleeveTip')
    tip.hidden = !record
    if (record) {
      tip.textContent = record.label
      tip.style.left = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8) + 'px'
      tip.style.top = Math.max(4, e.clientY - 38) + 'px'
    }
  }
  if (byFinger(e)) return fingers.move(e.pointerId, e.clientX, e.clientY)
  if (!drag || !e.isPrimary) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (Math.hypot(dx, dy) > 4) drag.move = true
  if (drag.move) {
    if(scope){
      scope.a+=dx*.0018;scope.e=T.MathUtils.clamp(scope.e+dy*.0018,-.87,.9)
      drag.x=e.clientX;drag.y=e.clientY;return
    }
    if (stars.looking()) { stars.drag(dx, dy); drag.x = e.clientX; drag.y = e.clientY; return }
    if (player.gallery) {
      const speed = camera.fov * Math.PI / 180 / innerHeight
      gallery.turn(dx * speed, -dy * speed)
      drag.x = e.clientX
      drag.y = e.clientY
      return
    }
    if (fixed.on) return
    yaw = drag.yaw - dx * 0.006
    if (ownNow) return eyes.tilt(drag.tilt + dy * .004)
    pitch = T.MathUtils.clamp(drag.pitch + dy * 0.004, player.swim===2?-.72:0.06, 0.975)
  }
}
canvas.onpointerleave = () => { $('sleeveTip').hidden = true }
canvas.onpointerup = (e) => {
  if (byFinger(e)) return fingers.up(e.pointerId)
  if (!e.isPrimary) return
  if (drag && !drag.move && e.button === 0 && playing) {
    clickWalk(e.clientX, e.clientY)
    openedOnRelease=modal.open
  }
  drag = null
}
canvas.onpointercancel = (e) => {
  if (byFinger(e)) return fingers.cancel(e.pointerId)
  drag = null
}
canvas.onwheel = (e) => {
  e.preventDefault()
  if (busyTable()) return
  if(scope){scope.scale=T.MathUtils.clamp(scope.scale+e.deltaY*.018,12,70);return}
  if (stars.looking()) return stars.wheel(e.deltaY)
  if (player.gallery) return gallery.zoom(Math.exp(e.deltaY * .0016))
  if (!ownNow && !fixed.on) zoom = T.MathUtils.clamp(zoom + e.deltaY * 0.006, 3.6, 17)
}
const held = (a, b) => Number(keyboard.has(a) || keyboard.has(b))
const steer = createSteering()
// What is on the screen follows yaw, pitch and zoom (camera.js); the keys go by what is on the screen.
const sight = createSight()
let cut = true
// Where the camera really stands, seen from the player.
function shownYaw(){
  const {x,z}=camera.getWorldDirection(facing)
  return Math.hypot(x,z)<.1?yaw:Math.atan2(-x,-z)
}
const facing = new T.Vector3()
function walk(dt) {
  if(scope){
    scope.a+=(held("KeyA","ArrowLeft")-held("KeyD","ArrowRight"))*dt*.71
    scope.e=T.MathUtils.clamp(scope.e+(held("KeyW","ArrowUp")-held("KeyS","ArrowDown"))*dt*.57,-.87,.9)
    return
  }
  if (stars.looking()) return stars.steer(held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'), held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown'), dt)
  if (player.gallery) {
    const horizontal = held('KeyA','ArrowLeft') - held('KeyD','ArrowRight') + held('KeyQ') - held('KeyR')
    const vertical = held('KeyS','ArrowDown') - held('KeyW','ArrowUp')
    if (horizontal || vertical) gallery.turn(horizontal * dt * 1.28, vertical * dt * .65)
    return
  }
  if (!fixed.on) yaw += (held('KeyQ') - held('KeyR')) * dt * 1.95
  if (cruise.busy || seaside.busy || rod.held()) return
  // On the second saddle one looks around; the one in front steers.
  if (player.behind) {
    path = []
    ring.visible = false
    if (zone !== player.room) updateZone()
    return
  }
  let right = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
    back = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
  const thumb = !right && !back && fingers?.stick.on ? fingers.stick : null
  if (thumb) { right = thumb.x; back = thumb.y }
  let { x, z } = steer(right, back, cut ? yaw : sight.now.yaw, shownYaw(), thumb?.turn)
  if (x || z) path = []
  if(player.swim===1 && player.gear===2 && riding){
    if(right)riding.steer=T.MathUtils.clamp(riding.steer-right*dt*1.7,-.72,.72)
    const d=riding.speed*dt
    player.dir=-half+riding.steer
    player.x-=Math.cos(riding.steer)*d
    player.z=T.MathUtils.clamp(player.z+Math.sin(riding.steer)*d,29.45,40.4)
    player.action='idle';riding.range-=d*(1+Math.abs(riding.steer)*.57)
    if(player.x<=strandAt(player.z)+1.18){dryLand();toast('浜まで乗れた！',true)}
    else if(riding.range<0)endRide()
    return
  }
  const pace = arena.pace(time), fast = pace.fast || !!held('ShiftLeft', 'ShiftRight') || !!thumb?.run
  dt *= pace.by
  while (path.length) {
    x = path[0].x - player.x
    z = path[0].z - player.z
    // Wheels need room to turn: a corner of the way counts as reached a little earlier.
    if (player.bike ? !cycle.reached(x, z, path.length > 1) : Math.hypot(x, z) > 0.126) break
    const arrival = path.shift()
    if (arrival.sit) sit(arrival.sit)
    if (arrival.keys && pianoNear(player))return seaside.context()?.use()
    if (arrival.water)return enterSea(arrival.water)
    if (arrival.vendor) street.vending()
    if (arrival.link)return arrival.link.use()
    x = z = 0
  }
  // Limit a click step to the waypoint even at low FPS with Shift held.
  const step = path.length ? Math.min(dt, Math.hypot(x, z) / (fast ? 6.4 : 3.68)) : dt
  const stairs=ground.stair
  const flight=ground.flight
  const onStairs=stairLevel(flight,player.x,player.z)!=null || balconyLevel(ground.balcony,player.x,player.z)<2.7 || stairs && stepY(stairs,player.x,player.z)!=null
  let sober=1
  if((x||z)&&!onStairs)({x,z,pace:sober}=tipsy.walk(time,x,z,path.length?Math.hypot(x,z):1))
  if(player.bike)cycle.step(dt,x||z?{x,z}:null,fast,path.length===1?Math.hypot(x,z):Infinity)
  else stride(player,onStairs?step*.79:player.swim?step*(player.swim===2?.72:.88):step*sober,player.swim?bathing()?basin:lagoon:ground,x,z,fast)
  if(player.swim && !bathing() && (x||z) && player.action!=='walk' && time>(player.stopHint||0)){
    player.stopHint=time+3;toast(atIslandShore(player)?'「灯台に上陸する」で桟橋へ':'ブイ・岸・桟橋を避けて泳ごう',true)
  }
  if(flight && player.z<=flight.z-stationLength-.07)return exitFlight(flight)
  if(stairs && Math.abs(stairs.x-player.x)<1.2){
    const d=stairs.z-player.z
    if(stairs===upper ? d>landing && d<landing+.58 : d<landing && d>landing-.58)crossLanding(stairs)
  }
  if (player.action === 'walk') player.gesture = null
  if (path.length && player.action !== 'walk') {
    if (path.at(-1).sit) toast('席まで進めません。少し近づいてから押してください')
    path = []
  }
  if (zone !== player.room) updateZone()
  else if (!inside && !player.gallery && !player.ticket && !player.activity) {
    const name = onDeck(player.x,player.z) ? 'バーの屋上' : player.room==='jinja' ? placeName(player.x,player.z) : player.z< -31&&player.x<10 ? (player.z< -58.9&&!(player.x< -24.4&&player.z> -62.5)?'ギコ学校 校庭':'北通り') : destinationOf(player).name
    if (source($('where')) !== name) $('where').textContent = name
  }
  ring.scale.setScalar(1+.14*Math.sin(time*6))
  ring.visible = path.length > 0
}
// The usual view from behind, one's own eyes (first-person.js) or cameras that stand still (fixed-view.js): chosen
// in the settings. At everything with a lens of its own the usual view comes back for that while.
const eyes = createEyes(), baseLens = camera.fov
let ownNow = false, satOn = null, steadyNow = false
const fixed = createFixed()
function lookThrough(own) {
  const leaving = ownNow && !own
  if (own !== ownNow) { ownNow = own; cut = true; eyes.straight() }
  cutNear.value = own || fixed.on ? 0 : 1
  const fov = own ? lensOf(camera.aspect) : baseLens
  if (own || leaving) { if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() } }
  camera.close = own ? .5 : undefined
  if (!scope) camera.scope = own
  // Whoever sits down looks the way the seat does.
  const seat = own ? player.seat : null
  if (seat && seat !== satOn && Number.isFinite(seat.slot?.dir)) { yaw = seat.slot.dir + Math.PI; eyes.straight(); cut = true }
  satOn = seat
}
const onFoot = () => playing && !studyCamera && !scope && !photo.active() && !busyTable() && !film.active && !sing.active && !cruise.busy && !seaside.busy && !rod.held() && !running.racing()
const ownEyes = () => eyes.on && onFoot() && throughEyes(player), steadyEyes = () => eyes.mode === 'fixed' && !inside?.keeper && onFoot() && stands(player)
const viewNames = { usual: 'ふつう（後ろからついていく）', own: '1人称（自分の目の高さ）', fixed: '固定（画面は動かず、キャラだけ動く）' }
const viewHtml = () => '<label>見え方<select id="viewChoice">' + Object.entries(viewNames).map(([id, name]) => `<option value="${id}"${id === eyes.mode ? ' selected' : ''}>${name}</option>`).join('') +
  '</select></label><small>変わるのは自分の画面だけです。自転車や泳ぎ、写真、ゲームの台などでは、その間だけ「ふつう」になります。</small>'
function chooseView(mode) {
  eyes.choose(mode)
  fixed.leave()
  cut = true
}
const eye = new T.Vector3(),
  look = new T.Vector3()
const resolveCamera = createOrbit()
let peek=0,behind=0,mid=0
function shownView(dt) {
  const shown = sight.turn({ yaw, pitch, zoom }, dt, cut)
  cut = false
  return shown
}
function follow(dt) {
  const jumped = cut, { yaw, pitch, zoom } = shownView(dt)
  // A telescope or the lookout may give back the wider lens of one's own eyes.
  if (!ownNow && !fixed.on && camera.fov !== baseLens) { camera.fov = baseLens; camera.updateProjectionMatrix() }
  if (film.frame(camera, dt) || sing.frame(camera, dt)) return
  if (player.activity?.kind==='wheel' && player.seat?.slot.ride) {
    if (!wheelOverview) {
      // Look out through the window on the side facing the selected view.
      const {x,y,z}=player.seat, dx=Math.sin(yaw), dz=Math.cos(yaw)
      const reach=Math.min(1.17/Math.abs(dx),.78/Math.abs(dz))
      camera.position.set(wheel.x+dx*reach, height(x,z)+y+1.04, z+dz*reach)
      camera.lookAt(camera.position.x+dx,camera.position.y-Math.tan(pitch),camera.position.z+dz)
      camera.updateMatrixWorld()
      return
    }
    // Include the hanging cabins and the platform, even on a portrait screen.
    const distance = 2.45 + Math.max(6.96, 6.28/camera.aspect)/Math.tan(camera.fov*Math.PI/360)
    look.set(wheel.x, 4.95, wheel.z)
    camera.position.set(wheel.x+distance, look.y+.18*distance, wheel.z+.2*distance)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    return
  }
  if(player.swim&&!bathing()){
    waterView+=((player.swim===2?1:0)-waterView)*(1-Math.exp(-dt*4.6))
    const dist=player.gear===2?6.5:4.63
    const y=T.MathUtils.lerp(-1.35,swimY(2,player.x,player.z),waterView)+.79
    look.set(player.x,y,player.z)
    const swimAngle=yaw+waterView*.48
    let px=player.x+dist*Math.sin(swimAngle),pz=player.z+dist*Math.cos(swimAngle)
    // The lens needs some water under it as well.
    const wetLens=(x,z)=>waterAt(x,z)&&depthAt(x,z)>1.7
    if(!wetLens(px,pz)&&waterView>.08){
      const a=swimPoint(px,pz)
      px=a.x;pz=a.z
      if(Math.hypot(px-player.x,pz-player.z)<2.2){px=player.x-2.75*Math.cos(yaw);pz=player.z+2.75*Math.sin(yaw)}
    }
    if(waterView>.09 && !wetLens(px,pz)){
      for(const angle of [.88,-.88,1.6,-1.6,Math.PI]){
        const a=swimAngle+angle,x=player.x+dist*Math.sin(a),z=player.z+dist*Math.cos(a)
        if(wetLens(x,z)){px=x;pz=z;break}
      }
    }
    const targetY=T.MathUtils.clamp(y+pitch*dist,Math.min(-1.08,Math.max(-10.2,bedAt(px,pz)+riseAt(px,pz)+.5)),-1.08)
    camera.position.set(px,T.MathUtils.lerp(y+1.22+dist*pitch,targetY,waterView),pz)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    return
  }
  waterView=0
  const at = player.seat || player
  const stairs=ground.stair
  const sy=indoorLevel(ground,at.x,at.z,true) ?? (stairs && stepY(stairs,at.x,at.z,true))
  const { x, y, z } = sight.aim(at.x, (sy ?? (player.seat ? height(at.x, at.z) : bathing() ? swimY(1,at.x,at.z) : floorOf(player))) + (player.seat?.y || 0), at.z, dt,
    (x, z) => bathing() ? inPool(x,z,.1) : ground.can(x, z, .2, isUnder(player)))
  if (ownNow) return eyes.place(camera, { x, y, z, yaw, sitting: !!player.seat || player.action === 'sit' }, dt, jumped)
  if (steadyNow) {
    if (jumped) fixed.leave()
    if (fixed.frame(camera, { ground, inside, at: { x: at.x, y: y - (player.seat?.y || 0), z: at.z, under: isUnder(player) }, level: levelAt, tall: camera.aspect < .8 }, dt)) return
  }
  // By the pool the camera lies down and gets up more slowly than the guest (camera.js).
  const weight = player.seat?.slot.recline ? player.seat.weight : 0
  if (player.seat?.slot.recline) bed = player.seat.slot.roofs ?? null
  else if (inside || jumped || lie.at < .004) bed = null
  const rest = lie.to(weight, dt, !bed || jumped)
  // Keep the player under the canopy in frame while preserving manual orbit and zoom.
  // Ease toward the beacon on approach. Manual orbit and zoom remain additive.
  const approach = player.ticket ? 1 - T.MathUtils.smoothstep(z, -10, 7) : 0
  // A little further back the faster one rides, so that more of the way ahead is seen.
  behind += ((cycle.rides ? (player.behind || player.bike > 4 ? .9 : .4) + cycle.speed * .17 : 0) + (cycle.middle && camera.aspect < 1 ? 1.1 : 0) - behind) * (1 - Math.exp(-dt * 1.7))
  // Two on a tandem: aim between them.
  mid += (cycle.middle - mid) * (1 - Math.exp(-dt * 3))
  const viewZoom = zoom + behind + (Math.max(3.6, zoom * 0.57) - zoom) * rest + 3.9 * approach
  const viewPitch = pitch + (0.31 - 0.3 * pitch) * rest - .2 * approach
  // Orbit relative to the bow. The tall aft cabin would otherwise hide
  // passengers halfway through the turn. Manual orbit remains additive.
  const angle = yaw + restAngle * rest + (player.ticket ? player.dir + .54 * approach : 0)
  const cos = Math.cos(angle),
    sin = Math.sin(angle)
  const mx = inside ? 0 : mid * Math.sin(player.dir), mz = inside ? 0 : mid * Math.cos(player.dir)
  look.set(x + mx, y + (inside ? 1.2 : playing ? 1.59 - 1.05 * rest : 1.98), z + mz)
  if(inside?.shop){
    const shift=Math.min(1,Math.max(0,(z+89.8)/3.35))*2.62
    look.z-=shift*cos
    look.x-=shift*sin
  }
  if(inside?.plan?.i!==11 && inside?.plan && !inside.roomy && !stairs && z>inside.start.z-2){
    const offset=Math.min(1,(z-inside.start.z+2)*.5)
    look.z-=offset*Math.cos(angle)*1.75
    look.x-=offset*Math.sin(angle)*1.75
    // Facing a door in a side wall, never aim from beyond that wall.
    const side=Math.max(Math.abs(x),ground.bounds.x-.5)
    look.x=T.MathUtils.clamp(look.x,-side,side)
  }
  const d = viewZoom * Math.cos(viewPitch)
  eye.set(look.x + sin * d, look.y + viewZoom * Math.sin(viewPitch), z + mz + cos * d)
  const flight=ground.flight
  if(flight && Math.abs(x-flight.x)<1.39 && z<flight.z+2.54 && cos>.36){
    const down=flight.sign<0
    const w=flight.w?flight.w-.3:.86
    eye.x=T.MathUtils.clamp(x+sin*1.5,flight.x-w,flight.x+w)
    eye.z=z+(down?3.33:3.68)
    eye.y=Math.min(down?2.23:2.28,y+(down?2.51:1.31)+pitch*.77)
    look.y=y+(down?.79:1.18)
    camera.position.copy(eye)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    return
  }
  if(stairs && Math.abs(x-stairs.x)<1.38 && stairs.z-z>-1.2 && stairs.z-z<(stairs===upper?landing+.56:stairLength+1.21)){
    const down=cos>=0
    const {behind,ceiling}=(down?descentView:ascentView)(stairs.z-z,zoom)
    eye.x=T.MathUtils.clamp(x+sin*behind,stairs.x-.96,stairs.x+.96)
    eye.z=z+(down?1:-1)*behind*Math.max(.61,Math.abs(cos))
    eye.y=Math.min(stairs.y+ceiling,y+(down?3.16:1.25)+pitch*.74)
    if(down && eye.z>stairs.z)eye.y+=Math.min(1.3,(eye.z-stairs.z)*.64)*(1-T.MathUtils.smoothstep(stairs.z-z,.92,2.65))
    look.y=y+(down?1.04:.93)
    camera.position.copy(eye)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    return
  }
  // From uphill, keep a clear view of the feet over the nearest riser.
  if (z > 1.35 && z < 5.15 && x > 3 && x < 14) {
    const weight = T.MathUtils.smoothstep(x, 3, 5) * (1 - T.MathUtils.smoothstep(x, 12.5, 14))
    const clearance = y + 0.78 * (eye.x - x) + 0.65
    eye.y += Math.max(0, clearance - eye.y) * weight
  }
  // Under the lookout: stay below the vault and off the side walls.
  if(!inside && !player.seat && y<0){
    if(isUnder(player)){
      // Facing a side wall, step back along the way instead of pressing into the player.
      eye.x=T.MathUtils.clamp(eye.x,tunnel.x-1,tunnel.x+1)
      const back=Math.sqrt(Math.max(0,3.9**2-(eye.x-x)**2))
      if(Math.abs(eye.z-z)<back)eye.z=z+(cos<0?-back:back)
    }
    if(inTunnel(eye.x,eye.z)){
      eye.x=T.MathUtils.clamp(eye.x,tunnel.x-1,tunnel.x+1)
      eye.y=Math.min(eye.y,1.75)
    }
  }
  // Keep the camera on the bather's side of the noren.
  if(inside && entrance?.name==='日和湯' && z< -90.4 && eye.z> -90.34){
    eye.z=-90.34
    if(player.seat?.slot.kind==='湯船')eye.y=Math.min(eye.y,2.62)
  }
  if(flight && cos<0 && Math.abs(x-flight.x)<1.82 && z<flight.z+5.3){
    eye.z=Math.max(eye.z,flight.z+.42)
    eye.y=Math.min(eye.y,2.17)
  }
  if(inside?.plan?.i===7 && camera.aspect<.8 && Math.abs(sin)>.66){
    look.y=1.58
    eye.y=Math.min(eye.y,2.77)
  }
  if(inside?.plan?.i===11){
    // Clamp the eye to the current side of the carriage. Leave the doors open.
    const aboard=x<-.18
    const doorView=Math.abs(x+2.39)<4.51 && Math.abs(z-Math.round(z/5)*5)<.69 && Math.abs(cos)<.24
    eye.x=T.MathUtils.clamp(eye.x,aboard||doorView?-4.31:.47,aboard&&!doorView?-.49:5.39)
    if(!aboard && sin>.83 && x>2.6)eye.z+=1.38
    eye.y=Math.min(eye.y,aboard?2.236:2.95)
    // The south end wall is solid. Stay on the platform side of it.
    eye.z=Math.min(eye.z,-81.42)
    look.y=y+1.17
  }
  if(inside?.snug && !(sy>2)){
    // Narrow rooms: slide along the side wall, but never press into the player.
    const side=Math.max(ground.bounds.x-.1,Math.abs(x)+2.4)
    eye.x=T.MathUtils.clamp(eye.x,-side,side)
    // Before a screen, and under the ceiling.
    if(inside.film)eye.set(eye.x,Math.min(eye.y,inside.film.top),Math.max(eye.z,inside.film.screen.z+.55))
  }
  if(inside?.above)eye.y=Math.min(eye.y,inside.above(x,z,eye))
  const aimHeight = look.y
  // Cast from below the eaves, and keep the entire figure in a short view.
  look.y = Math.min(aimHeight, y + 1.1)
  // Behind the hall wall the camera may stand on either side of it, below the ceiling.
  if(ground.screen){
    const above=x>ground.balcony.wall-.4 && sy>1
    ground.screen.h=above?ground.screen.low:6
    // On the stair keep out of the closed space below the passage.
    if(sy!=null && x<ground.balcony.inner && eye.z<ground.balcony.foot+.3 && eye.y<ground.balcony.h+.5)eye.x=Math.min(eye.x,ground.balcony.inner-.14)
  }
  if(player.seat?.slot.kind==='二階席'){
    // The gallery lies beyond the side wall: watch it from inside the hall.
    eye.x=Math.min(eye.x,ground.bounds.x-2.1)
    eye.y=Math.min(eye.y,4.9)
  }
  else if (player.activity?.kind!=='wheel') resolveCamera(ground, look, eye, dt, camera.aspect < .8, bed)
  if(ground.screen?.h===ground.screen?.low && ground.screen){
    eye.y=Math.min(eye.y,4.62)
    peek+=(glimpse(ground.balcony,{x,z},eye,player.seat?.8:.68)-peek)*(1-Math.exp(-dt*7))
    eye.z+=peek
  }else peek=0
  look.y = T.MathUtils.lerp(look.y, aimHeight, T.MathUtils.smoothstep(eye.distanceTo(look), 3.45, 5.7))
  camera.position.copy(eye)
  camera.lookAt(look)
  camera.updateMatrixWorld()
}
function updateResidents(dt) {
  time += dt
  const before = lives.size
  visitor.hidden = !inside || !!inside.plan || !ai.enabled || muted.has(visitor.name)
  const pier = playing && !inside ? [player, ...onlineChat.nearby()].filter(atPier) : []
  if (pierCrowd.size || pier.length) pierCrowd.step(dt, time, pier, modal.open)
  if (clubCrowd.size || player.room === 'club') {
    const players = playing && player.room === 'club' ? [player, ...onlineChat.nearby()] : []
    clubCrowd.step(dt, time, players, modal.open)
  }
  if (playing && !modal.open) routines(dt, time, climate.weather === '雨', period())
  for (const p of npcs) {
    if (inside?.plan && (p.clerk||p.visitor)) continue
    if (spectators.has(p) || p.outing || p.photo?.responding) continue
    let life = lives.get(p)
    // Seat visits only need local routes, even with language models off.
    const shoreWalk = p.name === 'ラムネ' || p.name === 'なぎ'
    if (shoreWalk || (ai.enabled && ((!p.clerk && !p.visitor) || inside))) {
      if (!life) {
        life = createLife(p, profiles.get(p.name))
        lives.set(p, life)
        p.wait = 0
      }
      if (playing && !modal.open)
        life.tick(
          dt,
          time,
          p.room === 'inside' ? ground : world,
          player,
          shoreWalk ? seatNeighbors() : npcs,
          period(),
          climate.weather,
        )
    } else {
      if (life) {
        life.stop()
        lives.delete(p)
      }
      if (!resumePatrol(p, dt, time, world)) tickNPC(p, dt, time, world, player)
    }
  }
  if (before !== lives.size && modal.open) refreshAI()
  if (playing && !modal.open) {
    greet(time, player, npcs, ground)
    chat.tick(time)
  }
}
const uncut = [], dark = new T.Color('#231d33')
let last = performance.now()
function loop(now) {
  const elapsed = Math.max(0.0001, (now - last) / 1000)
  last = now
  const sharedTime=programs.now()
  if (playing) picture.watch(elapsed)
  // The purse alone says who the keeper of the town is, not the name.
  const keeper = playing && !!ownPurse?.endless
  if (playing && ownPurse?.online) robe.know(purseName, keeper)
  const suited = robe.on && (playing ? keeper : robe.known)
  if (suited !== !!player.robe) {
    player.robe = suited
    worn.put(player)
  }
  // Gold only in the suit: with any other character the keeper is one of the visitors.
  player.warden = playing && player.robe
  if (!inside) shore.tick(time, camera.position, sky.lamps, sharedTime, cruise.departure)
  // Also at a gaming machine and behind an open sheet: that is where money moves.
  if (playing) { cruise.tick(); seaside.tick(); bank.tick(); giving.tick(); keep.tick() }
  if (playing) cycle.follow(now, Math.min(.1, elapsed))
  stickView?.draw(playing && !modal.open ? fingers.shown(performance.now()) : null, performance.now(), walksFree())
  if (playing && !modal.open && !busyTable()) {
    if (!photo.active()) walk(Math.min(riding?.13:.04, elapsed))
    if (!player.ticket && !seaside.busy) stepSeat(player, Math.min(0.08, elapsed))
    if (!photo.active()) street.tick(time)
    seatHint()
    locateDoor()
  }
  sandGames.update(time)
  const run=sharedTime/1000%10
  surfer.hidden=!!inside || player.room!=='sea' || run>=9.8
  surfer.x=run<4.51?49.45-run*3.4:34.116+(run-4.51)*2.9
  surfer.z=37.64+Math.sin(run*.628)*1.23
  surfer.gear=run<4.51?2:1
  surfer.dir=(run<4.51?-half:half)+.21*Math.cos(run*.628)
  if(!player.swim && player.gear===2){player.gear=1;riding=null}
  watchers.update(sharedTime,time,()=>[player,...npcs,...onlineChat.nearby()])
  // Who watches through the cameras of the town: everything outdoors goes by where they hang.
  let spy=games.spy,person=spy?.eyes??player
  const pane=windowed()&&!spy&&panes.texture?panes.lens:null
  const event=showFireworks(playing&&(!inside||pane)&&(!busyTable()||spy)?sharedTime:NaN,pane?{x:pane.position.x,z:pane.position.z,room:'sea'}:person,pane??camera,spy?null:music.ambience)
  const alert=$('showAlert')
  alert.hidden=!event||!!scope||event.t>6.6||event.t< -25||!['sea','hill','island'].includes(player.room)
  if(!alert.hidden){
    const s=event.t<0?'海の花火まで '+Math.ceil(-event.t)+'秒　見る':'海の花火　'+event.pattern+'を見る'
    if(alert.textContent!==s)alert.textContent=s
  }
  const realNow = Date.now()
  const second = Math.floor(realNow / 1000)
  if (second !== lastSecond) {
    lastSecond = second
    if (modal.open) countPlaces()
    towerTime = japanTime(realNow)
    climate.syncCalendar(realNow)
    if (playing) townNews.tick()
    refreshClock(clock.mode === 'auto' ? 15 : 90, realNow)
  }
  advanceResidents(elapsed, updateResidents)
  steadyNow = steadyEyes()
  if (!steadyNow) fixed.leave()
  lookThrough(ownEyes())
  if (studyCamera) studyCamera()
  else if (photo.active()) photo.update(elapsed)
  else if(scope) scopeView()
  else if (player.gallery) gallery.render()
  else if (!busyTable()) {
    follow(elapsed)
    if (!fixed.on) tipsy.camera(camera, time)
    if (!inside) rod.camera(camera)
  }
  updateSound(elapsed)
  if (playing) music.ambience?.update(player, mode === 0, wavesEnabled, fountainEnabled)
  else if (studyListener) music.ambience?.update(studyListener, mode === 0, false, fountainEnabled)
  const beat = djs.beat ?? music.beat,
    labels = []
  if (playing && !document.hidden) view.update(elapsed)
  matches.frame(now, time, beat)
  if (!inside) shogi.frame(now, Math.min(.1, elapsed), sky.night)
  games.frame(time, Math.min(.1, elapsed))
  spy = games.spy
  person = spy?.eyes ?? player
  hideout.tick(time, playing && !inside)
  // Whoever walks on or opens something has seen enough of the machine.
  const watching = jukeShot.active(time) && inside?.plan?.i === 12 && !modal.open && player.action !== 'walk'
  if (watching) jukeShot.frame(time, camera, inside.machines[0].unit)
  else jukeShot.stop()
  if (playing) {
    glasses.tick(time)
    cycle.tick(time, inside ? [] : onlineChat.nearby())
    if (!inside) stood.tick(camera.position)
    tipsy.tick(time, elapsed, !busyTable() && !photo.active() && !scope && !player.gallery)
  }
  if (player.action === 'walk' || modal.open) glasses.lookAway()
  const pouring = glasses.watching(time) && !!inside && !photo.active()
  if (pouring) glasses.view(time, camera)
  document.body.classList.toggle('atJuke', watching || pouring || !!fire.camera || stars.looking())
  fire.tick(time, elapsed, { playing, here: inside?.plan?.i === 0, base: camera })
  const byFire = !!fire.camera && !photo.active()
  if (stars.tick(time, elapsed, { base: camera, playing })) nearest = null
  const lens = byFire ? fire.camera : stars.camera && !photo.active() ? stars.camera : matches.active() ? matches.camera : shogi.active() ? shogi.camera : games.active() ? games.camera : watching ? jukeShot.camera : pouring ? glasses.camera : camera
  lens.updateMatrixWorld(true)
  camera.away = lens === camera ? fixed.away : 0
  actors.forEach((p, i) => visuals[i].update(lens, time, beat, labels, ground, playing, person))
  cardRoom.tick(inside, [lens, time, beat, labels, ground, playing, player])
  bowlingHall.tick(inside, [lens, time, beat, labels, ground, playing, player])
  // Seen through the player's own eyes while a machine is played.
  if (games.active() && !games.shows || film.active || sing.active || watching || pouring || player.photo?.away) visuals[0].mesh.visible = false
  if (playing) onlineChat.frame(now, elapsed, lens, time, beat, labels, ground, person)
  const company=playing?onlineChat.nearby():[],listener=playing?player:null
  const recital=playPiano(sharedTime,listener,company,seaside.pianoUntil)||playRoof(sharedTime,listener,company)
  recitals.tick(time, sharedTime, playing && !inside && [player, ...company].some(atPier))
  if($('pianoStatus').textContent!==recital) {
    $('pianoStatus').textContent=recital
    $('pianoStatus').hidden=!recital
    locateDoor()
  }
  showNames(labels, innerWidth, !inside && playing ? signBounds(lens,kit.signs,innerWidth,innerHeight) : [])
  if (playing && !inside) {
    if (!modal.open) cats.step(time, person, actors, onlineChat.nearby)
    drawStreet(time, person, sky.lamps, actors, onlineChat.nearby)
  }
  hidden.tick(time, !!inside || !playing)
  passing.tick(time)
  corners.tick(time)
  combing.tick(time, !!inside || !playing)
  if (!inside) angling.tick(time)
  if (!inside) bikes.tick(lens.position, sky.night)
  festive.tick(realNow, { lens, night: sky.night, player, shown: !inside })
  rod.tick(time, elapsed, { playing, inside: !!inside, camera: camera.position, night: sky.night, others: playing && !inside ? onlineChat.nearby() : [] })
  if (!inside) (lively ??= livelyFronts(kit, outside, world.doors)).tick(time, person, { ...towerTime, night: sky.night })
  if (!inside) hallFront.tick(time, lens.position, sky.lamps)
  if (!inside) southern.tick(lens.position)
  if (resort.tick(time, lens, sky, !inside, inside ? [] : [player,...seatNeighbors()], elapsed, bed && player.seat && { x: player.seat.x, z: player.seat.z, down: lie.at })) renderer.shadowMap.needsUpdate = true
  if (playing && !player.gallery) trail(time,player,climate)
  clap.tick(time)
  if (climate.tick(time, studyOrigin || person, renderer.getPixelRatio(), programs.now())) renderer.shadowMap.needsUpdate = true
  if (sky.tick(time, camera, elapsed, windowed() ? 'window' : !!inside, player.gallery, sharedTime)) renderer.shadowMap.needsUpdate = true
  if(!inside){
    if(reefTick(player,lens,sharedTime/1000,elapsed,sky.night))renderer.shadowMap.needsUpdate=true
  if(!inside)north.tick(sharedTime/1000%86400,elapsed,[player,...seatNeighbors()])
  if(!inside)shrine.tick(time,shogi.active()?lens.position:camera.position,sky.night,climate.season)
  if(playing && !inside)staff.tick(time,person)
  if(!inside)arena.tick(time,elapsed,camera.position,[player,...seatNeighbors()],player,s=>toast(s,true))
  running.tick(time)
    if(player.swim && lens.position.y<-.61 && !matches.active()){
      murk(T.MathUtils.smoothstep(-lens.position.y,1.5,9),sky.night,scene.fog)
    }
  }
  // Shopkeepers stand outside and inside.
  if(playing)keepers.tick(time,person)
  if(playing)iwao.tick(time,elapsed)
  if(playing)mona.tick(time,Math.min(.1,elapsed),camera)
  if(playing)film.tick()
  if(playing)sing.tick()
  if(playing)djs.tick(time,lens)
  if(inside?.film){inside.film.watching=film.active;inside.film.covered=film.showing}
  filmSound(playing&&!document.hidden&&!spy?inside?.film:null,player,film.active)
  const minute = towerTime.minute
  if (playing && bells && realNow - lastDusk > 5000 && strikes(lastMinute, minute))
    music.ambience?.chime(player, mode === 0, climate.season)
  lastMinute = minute
  core.tick(time, towerTime.second, climate, sky.night)
  inside?.animate?.(time,sky.night,sky.lamps,climate.weather,player,climate.season,camera.position,lens)
  if(windowed()){
    inside.outlook?.feed(time,panes.still)
    panes.tick(lens,inside.machines.find(m=>m.unit?.view).unit,inside.outlook??inside.stay?.house)
  }
  inside?.screen?.(time, radio, broadcast)
  danceFloor(beat, music.playing, music.index, mode, music.spectrum())
  if (!inside) mural.tick(time, beat, music.playing, music.spectrum(), sky.night, camera.position)
  const dancing = player.action === 'dance'
  if ($('dance').classList.contains('on') !== dancing) {
    $('dance').classList.toggle('on', dancing)
    $('dance').innerHTML = icon('note') + (dancing ? '止める' : '踊る')
  }
  hallPreview.visible=!inside && Math.abs(lens.position.x-upper.x)<8 &&
    Math.abs(lens.position.z-upper.z)<16
  // A camera of the town sends a dozen pictures a second; in between the last one stays.
  if (!spy || spy.due) {
    spy?.before?.()
    const cutaway = lens === camera && fixed.cut(!!inside?.open), behind = scene.background
    if (cutaway) { renderer.clippingPlanes = cutaway; if (!inside.open) { scene.background = dark; sky.dome.visible = false } }
    renderer.render(lens === stars.camera && stars.scene || scene, lens)
    if (cutaway) { renderer.clippingPlanes = uncut; scene.background = behind; sky.dome.visible = true }
    spy?.drawn()
  }
  requestAnimationFrame(loop)
}
ring.visible = false
requestAnimationFrame(loop)
