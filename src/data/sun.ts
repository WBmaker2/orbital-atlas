import type { SunData } from './types'

export const SUN_DATA: SunData = {
  id: 'sun',
  name: '태양',
  kind: 'star',
  color: '#f1a52f',
  accent: '#e6a03b',
  radiusKm: 695700,
  massE24Kg: 1988400,
  distanceLabel: '태양 중심 모형의 원점',
  fact: '태양은 G2V형 주계열성입니다. 중심핵의 수소 핵융합이 태양계에 빛과 열을 공급합니다.',
  layers: [
    { name: '핵', color: '#cf4d2d', detail: '수소 핵융합이 일어나는 중심부' },
    { name: '복사층', color: '#e47a32', detail: '에너지가 복사로 바깥쪽으로 이동하는 층' },
    { name: '대류층', color: '#f0a33d', detail: '뜨거운 물질의 대류가 에너지를 나르는 층' },
    { name: '광구', color: '#ffd16b', detail: '눈에 보이는 태양의 층, 고체 표면이 아님' },
  ],
  texturePath: '/assets/sun.jpg',
  sourceUrl: 'https://science.nasa.gov/sun/facts/',
  interiorNote: '층의 경계와 두께는 설명용 모형입니다. 광구는 보이는 층이지 고체 표면이 아니며, 그 바깥에는 채층·천이영역·코로나가 이어집니다.',
  appearanceNote: '입상 무늬와 흑점을 드러내도록 색상과 대비를 조정한 생성 이미지입니다. 실제 관측 사진이 아닙니다.',
  starClass: 'G2V',
  photosphereTemperatureC: 5500,
  coreTemperatureC: 15000000,
  equatorialRotationDays: 25,
  polarRotationDays: 36,
  energySource: '중심핵의 수소 핵융합',
}
