import type { PlanetData } from './types'

// Mean orbital elements at J2000.0. Angles are degrees; distances use AU.
// Values are the compact JPL approximate-elements set used for the educational model.
export const PLANETS: PlanetData[] = [
  {
    id: 'mercury', name: '수성', kind: 'planet', type: 'terrestrial', color: '#b8a28d', accent: '#e5bd8b',
    radiusKm: 2439.4, massE24Kg: 0.330103, siderealPeriodDays: 58.6462, massEarths: 0.0553, orbitalPeriodDays: 87.97,
    orbitalElements: { semiMajorAxisAu: 0.38709927, eccentricity: 0.20563593, inclinationDeg: 7.00497902, meanLongitudeDeg: 252.2503235, longitudeOfPeriapsisDeg: 77.45779628, longitudeOfAscendingNodeDeg: 48.33076593 },
    distanceLabel: '0.39 AU', fact: '지구일 88일보다 짧은 1년을 가진 작고 대기가 희박한 세계입니다.',
    layers: [{ name: '철 핵', color: '#c7623b', detail: '비중이 큰 금속 핵' }, { name: '규산염 맨틀', color: '#b97856', detail: '암석 맨틀' }, { name: '지각', color: '#d5b593', detail: '얇은 표면 지각' }], texturePath: '/assets/mercury.jpg', sourceUrl: 'https://science.nasa.gov/mercury/facts/', interiorNote: '층의 경계는 밀도와 지구물리학 자료로 추정한 것입니다.', appearanceNote: '회색 충돌구와 밝은 방사무늬를 강조한 생성 텍스처입니다.',
  },
  {
    id: 'venus', name: '금성', kind: 'planet', type: 'terrestrial', color: '#d7a85e', accent: '#f0c787',
    radiusKm: 6051.8, massE24Kg: 4.86731, siderealPeriodDays: -243.018, massEarths: 0.815, orbitalPeriodDays: 224.7,
    orbitalElements: { semiMajorAxisAu: 0.72333566, eccentricity: 0.00677672, inclinationDeg: 3.39467605, meanLongitudeDeg: 181.9790995, longitudeOfPeriapsisDeg: 131.60246718, longitudeOfAscendingNodeDeg: 76.67984255 },
    distanceLabel: '0.72 AU', fact: '구름에 둘러싸인 온실 행성으로, 느리게 역행 자전합니다.',
    layers: [{ name: '핵', color: '#c87543', detail: '철이 풍부한 핵' }, { name: '맨틀', color: '#d5a062', detail: '뜨거운 규산염 맨틀' }, { name: '지각', color: '#e6c98d', detail: '현무암질 지각' }], texturePath: '/assets/venus.jpg', sourceUrl: 'https://science.nasa.gov/venus/venus-facts/', interiorNote: '내부 구조는 중력, 레이더, 열 자료를 바탕으로 모형화했습니다.', appearanceNote: '표면이 보이지 않는 옅은 크림색 구름층을 나타냅니다.',
  },
  {
    id: 'earth', name: '지구', kind: 'planet', type: 'terrestrial', color: '#3c83a7', accent: '#75c6dc',
    radiusKm: 6371.0084, massE24Kg: 5.97217, siderealPeriodDays: 0.99726968, massEarths: 1, orbitalPeriodDays: 365.256,
    orbitalElements: { semiMajorAxisAu: 1.00000261, eccentricity: 0.01671123, inclinationDeg: -0.00001531, meanLongitudeDeg: 100.46457166, longitudeOfPeriapsisDeg: 102.93768193, longitudeOfAscendingNodeDeg: 0 },
    distanceLabel: '1.00 AU', fact: '바다와 생명이 있는 우리의 행성으로, 시뮬레이션의 기준 천체입니다.',
    layers: [{ name: '내핵', color: '#ffd18c', detail: '고체 철·니켈' }, { name: '외핵', color: '#e98a4d', detail: '액체 금속' }, { name: '맨틀', color: '#bc5a48', detail: '대부분 고체이며 천천히 흐름' }, { name: '지각', color: '#4e9ab0', detail: '얇은 암석 껍질' }], texturePath: '/assets/earth.jpg', sourceUrl: 'https://science.nasa.gov/earth/facts/', interiorNote: '교육용 모형입니다. 맨틀은 대부분 고체 암석이며 지질학적 시간에 걸쳐 천천히 흐릅니다.',
  },
  {
    id: 'mars', name: '화성', kind: 'planet', type: 'terrestrial', color: '#a8513d', accent: '#d87955',
    radiusKm: 3389.5, massE24Kg: 0.641691, siderealPeriodDays: 1.02595676, massEarths: 0.107, orbitalPeriodDays: 686.98,
    orbitalElements: { semiMajorAxisAu: 1.52371034, eccentricity: 0.0933941, inclinationDeg: 1.84969142, meanLongitudeDeg: -4.55343205, longitudeOfPeriapsisDeg: -23.94362959, longitudeOfAscendingNodeDeg: 49.55953891 },
    distanceLabel: '1.52 AU', fact: '철이 풍부한 먼지와 오래된 계곡망이 있는 차가운 사막 행성입니다.',
    layers: [{ name: '핵', color: '#8d4131', detail: '철·황 핵' }, { name: '맨틀', color: '#b8664a', detail: '암석 맨틀' }, { name: '지각', color: '#c97955', detail: '산화된 지각' }], texturePath: '/assets/mars.jpg', sourceUrl: 'https://science.nasa.gov/mars/facts/', interiorNote: '내부는 지진, 측지, 우주선 관측 자료로 추정한 것입니다.',
  },
  {
    id: 'jupiter', name: '목성', kind: 'planet', type: 'gas giant', color: '#be926e', accent: '#efc596',
    radiusKm: 69911, massE24Kg: 1898.125, siderealPeriodDays: 0.41354, massEarths: 317.8, orbitalPeriodDays: 4332.59,
    orbitalElements: { semiMajorAxisAu: 5.202887, eccentricity: 0.04838624, inclinationDeg: 1.30439695, meanLongitudeDeg: 34.39644051, longitudeOfPeriapsisDeg: 14.72847983, longitudeOfAscendingNodeDeg: 100.47390909 },
    distanceLabel: '5.20 AU', fact: '태양계에서 가장 큰 행성으로, 깊은 대기를 가지며 고체 표면은 없습니다.',
    layers: [{ name: '희석된 핵', color: '#c66e45', detail: '무거운 원소가 일부 녹아든 퍼진 중심부' }, { name: '금속성 수소', color: '#dcae74', detail: '전기가 흐르는 유체' }, { name: '분자 수소·헬륨', color: '#c48768', detail: '깊은 유체 외피' }, { name: '구름층 상부', color: '#eee0be', detail: '보이는 대기' }], texturePath: '/assets/jupiter.jpg', sourceUrl: 'https://science.nasa.gov/jupiter/jupiter-facts/', interiorNote: '목성에는 확인된 뚜렷한 고체 핵 경계가 없습니다. 이 단면은 불확실성을 포함한 현재 내부 모형을 보여줍니다.',
  },
  {
    id: 'saturn', name: '토성', kind: 'planet', type: 'gas giant', color: '#d3b47c', accent: '#f1d49c',
    radiusKm: 58232, massE24Kg: 568.317, siderealPeriodDays: 0.44401, massEarths: 95.16, orbitalPeriodDays: 10759.22,
    orbitalElements: { semiMajorAxisAu: 9.53667594, eccentricity: 0.05386179, inclinationDeg: 2.48599187, meanLongitudeDeg: 49.95424423, longitudeOfPeriapsisDeg: 92.59887831, longitudeOfAscendingNodeDeg: 113.66242448 },
    distanceLabel: '9.54 AU', fact: '밝고 얼음으로 된 고리를 두른 옅은 가스 행성입니다.',
    layers: [{ name: '무거운 원소 중심부', color: '#ad654b', detail: '모형에 따른 핵 영역' }, { name: '금속성 수소', color: '#d4a36e', detail: '전기가 흐르는 유체' }, { name: '분자 수소·헬륨', color: '#dabd88', detail: '유체 외피' }, { name: '구름층 상부', color: '#f2dfb6', detail: '띠와 연무' }], texturePath: '/assets/saturn.jpg', sourceUrl: 'https://science.nasa.gov/saturn/facts/', interiorNote: '가스 행성의 내부는 점진적으로 이어집니다. 여기서 층의 두께는 설명용입니다.', appearanceNote: '옅은 황금색 수평 구름 띠를 강조했으며 고리는 별도 그래픽입니다.',
  },
  {
    id: 'uranus', name: '천왕성', kind: 'planet', type: 'ice giant', color: '#83b9bf', accent: '#b4e6e5',
    radiusKm: 25362, massE24Kg: 86.8099, siderealPeriodDays: -0.71833, massEarths: 14.54, orbitalPeriodDays: 30687.15,
    orbitalElements: { semiMajorAxisAu: 19.18916464, eccentricity: 0.04725744, inclinationDeg: 0.77263783, meanLongitudeDeg: 313.23810451, longitudeOfPeriapsisDeg: 170.9542763, longitudeOfAscendingNodeDeg: 74.01692503 },
    distanceLabel: '19.19 AU', fact: '옆으로 크게 기울어진 자전축과 희미한 고리를 가진 거대 얼음 행성입니다.',
    layers: [{ name: '암석 핵', color: '#8e5f54', detail: '모형에 따른 핵' }, { name: '고온·고밀도 유체', color: '#74aeb7', detail: '물·암모니아·메탄 성분' }, { name: '수소·헬륨·메탄 대기', color: '#9bd8d4', detail: '서서히 이어지는 경계' }], texturePath: '/assets/uranus.jpg', sourceUrl: 'https://science.nasa.gov/uranus/facts/', interiorNote: '여기서 얼음은 화학적 분류이며 얼어 있는 고체를 뜻하지 않습니다. 맨틀은 뜨겁고 조밀한 유체이며 대기와 뚜렷한 경계가 없습니다.', appearanceNote: '실제 색조에 가깝게 옅은 청록색을 유지하고, 약한 띠와 극지 연무만 보입니다.',
  },
  {
    id: 'neptune', name: '해왕성', kind: 'planet', type: 'ice giant', color: '#426ca9', accent: '#7fb6ed',
    radiusKm: 24622, massE24Kg: 102.4092, siderealPeriodDays: 0.67125, massEarths: 17.15, orbitalPeriodDays: 60190.03,
    orbitalElements: { semiMajorAxisAu: 30.06992276, eccentricity: 0.00859048, inclinationDeg: 1.77004347, meanLongitudeDeg: -55.12002969, longitudeOfPeriapsisDeg: 44.96476227, longitudeOfAscendingNodeDeg: 131.78422574 },
    distanceLabel: '30.07 AU', fact: '태양계의 가장 바깥쪽에 있는 푸르고 바람이 강한 거대 얼음 행성입니다.',
    layers: [{ name: '암석 핵', color: '#76524f', detail: '모형에 따른 핵' }, { name: '고온·고밀도 유체', color: '#3d78a7', detail: '물·암모니아·메탄 성분' }, { name: '수소·헬륨·메탄 대기', color: '#5b98cf', detail: '서서히 이어지는 경계' }], texturePath: '/assets/neptune.jpg', sourceUrl: 'https://science.nasa.gov/neptune/neptune-facts/', interiorNote: '여기서 얼음은 화학적 분류이며 얼어 있는 고체를 뜻하지 않습니다. 맨틀은 뜨겁고 조밀한 유체이고 경계는 점진적입니다.', appearanceNote: '2024년 색 재평가를 반영해 짙은 남색 대신 옅은 청록색과 절제된 띠를 사용했습니다.',
  },
]

export const PLANET_BY_ID = Object.fromEntries(PLANETS.map((planet) => [planet.id, planet])) as Record<string, PlanetData>

export const PLANET_TYPE_LABELS: Record<PlanetData['type'], string> = {
  terrestrial: '지구형 행성',
  'gas giant': '거대 가스 행성',
  'ice giant': '거대 얼음 행성',
}

export const DATA_SOURCES = [
  { label: 'JPL 근사 궤도 요소', url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html' },
  { label: 'NASA 행성 자료', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
  { label: 'NASA 태양계 탐사', url: 'https://solarsystem.nasa.gov/planets/overview/' },
]
