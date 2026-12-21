// Master product catalog derived directly from "Relacioón productos master.csv" + Live Wix Stores/Products Sync
import { useState, useEffect, useMemo } from 'react';
import {
  getWixStoreProducts,
  getCachedWixStoreProductsSync,
  formatWixImageUrl,
} from '../services/wixService.js';

export const RAW_PRODUCTOS_MASTER = [
  {
    id: 591,
    reference: '3589240000',
    idShopDefault: 1,
    priceTaxExcluded: 3270.689655,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 195/65R15 Continental Premium Contact 6 91 H',
    slug: 'llanta-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5789,
    legend: 'Llanta 195/65R15 Continental Premium Contact 6 91 H',
    finalPriceTaxExcluded: 3270.689655,
    quantity: 4,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5790-superlarge_default_2x/paquete-de-2-llantas-195/65r15-continental-premium-contact-6-91-h.jpg',
      'https://llantas.jasman.com.mx/5789-superlarge_default_2x/paquete-de-2-llantas-195/65r15-continental-premium-contact-6-91-h.jpg',
      'https://llantas.jasman.com.mx/5787-superlarge_default_2x/paquete-de-2-llantas-195/65r15-continental-premium-contact-6-91-h.jpg',
      'https://llantas.jasman.com.mx/5788-superlarge_default_2x/paquete-de-2-llantas-195/65r15-continental-premium-contact-6-91-h.jpg',
    ],
  },
  {
    id: 590,
    reference: '1027588',
    idShopDefault: 1,
    priceTaxExcluded: 1206.034483,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 175/70R14 84T HK Hankook Kinergy ST H735 PCR',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Llanta de automóvil',
    idImage: 5785,
    legend: '',
    finalPriceTaxExcluded: 1206.034483,
    quantity: 173,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5785-superlarge_default_2x/llanta-175/70r14-84t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5784-superlarge_default_2x/llanta-175/70r14-84t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5783-superlarge_default_2x/llanta-175/70r14-84t-hk-hankook-kinergy-st-h735-pcr.jpg',
    ],
  },
  {
    id: 589,
    reference: '1014358',
    idShopDefault: 1,
    priceTaxExcluded: 1608.62069,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 205/55R16 Hankook Ventus V2 concept2 94 V',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5781,
    legend: '',
    finalPriceTaxExcluded: 1608.62069,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5781-superlarge_default_2x/llanta-205/55r16-hankook-ventus-v2-concept2-94-v.jpg',
      'https://llantas.jasman.com.mx/5780-superlarge_default_2x/llanta-205/55r16-hankook-ventus-v2-concept2-94-v.jpg',
      'https://llantas.jasman.com.mx/5779-superlarge_default_2x/llanta-205/55r16-hankook-ventus-v2-concept2-94-v.jpg',
    ],
  },
  {
    id: 588,
    reference: '1029145',
    idShopDefault: 1,
    priceTaxExcluded: 1474.137931,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/65R15 88T HK Hankook Kinergy ST H735 PCR',
    slug: 'paquete-de-2-llantas-185-65r15-88t-hk-hankook-kinergy-st-h735-pcr',
    category: 'Paquetes',
    idImage: 5777,
    legend: '',
    finalPriceTaxExcluded: 1474.137931,
    quantity: 2,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5777-superlarge_default_2x/llanta-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5776-superlarge_default_2x/llanta-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5775-superlarge_default_2x/llanta-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
    ],
  },
  {
    id: 587,
    reference: '1011163',
    idShopDefault: 1,
    priceTaxExcluded: 1506.896552,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'copia de Paquete de 2 Llantas 185/60 R15 84H Hankook Optimo H426',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5773,
    legend: '',
    finalPriceTaxExcluded: 1506.896552,
    quantity: 22,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5773-superlarge_default_2x/copia-de-paquete-de-2-llantas-185/60-r15-84h-hankook-optimo-h426.jpg',
      'https://llantas.jasman.com.mx/5772-superlarge_default_2x/copia-de-paquete-de-2-llantas-185/60-r15-84h-hankook-optimo-h426.jpg',
      'https://llantas.jasman.com.mx/5771-superlarge_default_2x/copia-de-paquete-de-2-llantas-185/60-r15-84h-hankook-optimo-h426.jpg',
    ],
  },
  {
    id: 586,
    reference: '1027596',
    idShopDefault: 1,
    priceTaxExcluded: 1292.241379,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/60R14 82T HK Hankook Kinergy ST H735 PCR',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Llanta de automóvil',
    idImage: 5769,
    legend: '',
    finalPriceTaxExcluded: 1292.241379,
    quantity: 2,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5769-superlarge_default_2x/llanta-185/60r14-82t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5767-superlarge_default_2x/llanta-185/60r14-82t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5768-superlarge_default_2x/llanta-185/60r14-82t-hk-hankook-kinergy-st-h735-pcr.jpg',
    ],
  },
  {
    id: 582,
    reference: '1024757',
    idShopDefault: 1,
    priceTaxExcluded: 0,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/65R15 Hankook Kinergy ST 88 T',
    slug: 'llanta-185-65r15-hankook-kinergy-st-88-t',
    category: 'Llanta de automóvil',
    idImage: 5755,
    legend: 'Llanta 185/65R15 Hankook Kinergy ST 88 T',
    finalPriceTaxExcluded: 0,
    quantity: 0,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5755-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-st-88-t.jpg',
      'https://llantas.jasman.com.mx/5756-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-st-88-t.jpg',
      'https://llantas.jasman.com.mx/5757-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-st-88-t.jpg',
    ],
  },
  {
    id: 580,
    reference: '1014358',
    idShopDefault: 1,
    priceTaxExcluded: 3281.62,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 205/55R16 Hankook Ventus V2 concept2 94 V',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5735,
    legend: '',
    finalPriceTaxExcluded: 3281.62,
    quantity: 3,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5735-superlarge_default_2x/paquete-de-2-llantas-205/55r16-hankook-ventus-v2-concept2-94-v.jpg',
      'https://llantas.jasman.com.mx/5738-superlarge_default_2x/paquete-de-2-llantas-205/55r16-hankook-ventus-v2-concept2-94-v.jpg',
      'https://llantas.jasman.com.mx/5737-superlarge_default_2x/paquete-de-2-llantas-205/55r16-hankook-ventus-v2-concept2-94-v.jpg',
      'https://llantas.jasman.com.mx/5736-superlarge_default_2x/paquete-de-2-llantas-205/55r16-hankook-ventus-v2-concept2-94-v.jpg',
    ],
  },
  {
    id: 579,
    reference: '1022058',
    idShopDefault: 1,
    priceTaxExcluded: 2924.98,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 185/65R15 88T HK Hankook Kinergy ST H735 PCR',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5730,
    legend: '',
    finalPriceTaxExcluded: 2924.98,
    quantity: 1,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5730-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5729-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5727-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5728-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
    ],
  },
  {
    id: 578,
    reference: '1029145',
    idShopDefault: 1,
    priceTaxExcluded: 2969.76,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 185/65R15 88T HK Hankook Kinergy ST H735 PCR',
    slug: 'paquete-de-2-llantas-185-65r15-88t-hk-hankook-kinergy-st-h735-pcr',
    category: 'Paquetes',
    idImage: 5723,
    legend: '',
    finalPriceTaxExcluded: 2969.76,
    quantity: 2,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5723-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5726-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5725-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5724-superlarge_default_2x/paquete-de-2-llantas-185/65r15-88t-hk-hankook-kinergy-st-h735-pcr.jpg',
    ],
  },
  {
    id: 577,
    reference: '3135190000',
    idShopDefault: 1,
    priceTaxExcluded: 3270.02,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 205/55R16 91V CNT Continental FR UltraContact',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5739,
    legend: '',
    finalPriceTaxExcluded: 3270.02,
    quantity: 2166,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5739-superlarge_default_2x/paquete-de-2-llantas-205/55r16-91v-cnt-continental-fr-ultracontact.jpg',
      'https://llantas.jasman.com.mx/5742-superlarge_default_2x/paquete-de-2-llantas-205/55r16-91v-cnt-continental-fr-ultracontact.jpg',
      'https://llantas.jasman.com.mx/5740-superlarge_default_2x/paquete-de-2-llantas-205/55r16-91v-cnt-continental-fr-ultracontact.jpg',
      'https://llantas.jasman.com.mx/5741-superlarge_default_2x/paquete-de-2-llantas-205/55r16-91v-cnt-continental-fr-ultracontact.jpg',
    ],
  },
  {
    id: 576,
    reference: '1027596',
    idShopDefault: 1,
    priceTaxExcluded: 2471.99,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 185/60R14 82T HK Hankook Kinergy ST H735 PCR',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5709,
    legend: '',
    finalPriceTaxExcluded: 2471.99,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5709-superlarge_default_2x/paquete-de-2-llantas-185/60r14-82t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5710-superlarge_default_2x/paquete-de-2-llantas-185/60r14-82t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5707-superlarge_default_2x/paquete-de-2-llantas-185/60r14-82t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5708-superlarge_default_2x/paquete-de-2-llantas-185/60r14-82t-hk-hankook-kinergy-st-h735-pcr.jpg',
    ],
  },
  {
    id: 575,
    reference: '15508610000',
    idShopDefault: 1,
    priceTaxExcluded: 3188.79,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 205/55 R16 91V CONTINENTAL  FR POWC 2 Powercontact 2',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5701,
    legend: '',
    finalPriceTaxExcluded: 3188.79,
    quantity: 198,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5701-superlarge_default_2x/paquete-de-2-llantas-205/55-r16-91v-continental-fr-powc-2-powercontact-2.jpg',
      'https://llantas.jasman.com.mx/5702-superlarge_default_2x/paquete-de-2-llantas-205/55-r16-91v-continental-fr-powc-2-powercontact-2.jpg',
      'https://llantas.jasman.com.mx/5700-superlarge_default_2x/paquete-de-2-llantas-205/55-r16-91v-continental-fr-powc-2-powercontact-2.jpg',
      'https://llantas.jasman.com.mx/5699-superlarge_default_2x/paquete-de-2-llantas-205/55-r16-91v-continental-fr-powc-2-powercontact-2.jpg',
    ],
  },
  {
    id: 574,
    reference: '1027588',
    idShopDefault: 1,
    priceTaxExcluded: 2318.103448,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 175/70R14 84T HK Hankook Kinergy ST H735 PCR',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5694,
    legend: '',
    finalPriceTaxExcluded: 2318.103448,
    quantity: 174,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5694-superlarge_default_2x/paquete-de-2-llantas-175/70r14-84t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5693-superlarge_default_2x/paquete-de-2-llantas-175/70r14-84t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5692-superlarge_default_2x/paquete-de-2-llantas-175/70r14-84t-hk-hankook-kinergy-st-h735-pcr.jpg',
      'https://llantas.jasman.com.mx/5691-superlarge_default_2x/paquete-de-2-llantas-175/70r14-84t-hk-hankook-kinergy-st-h735-pcr.jpg',
    ],
  },
  {
    id: 573,
    reference: '1011163',
    idShopDefault: 1,
    priceTaxExcluded: 2964.57,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Paquete de 2 Llantas 185/60 R15 84H Hankook Optimo H426',
    slug: 'paquete-de-2-llantas-195-65r15-continental-premium-contact-6-91-h',
    category: 'Paquetes',
    idImage: 5711,
    legend: '',
    finalPriceTaxExcluded: 2964.57,
    quantity: 20,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5711-superlarge_default_2x/paquete-de-2-llantas-185/60-r15-84h-hankook-optimo-h426.jpg',
      'https://llantas.jasman.com.mx/5714-superlarge_default_2x/paquete-de-2-llantas-185/60-r15-84h-hankook-optimo-h426.jpg',
      'https://llantas.jasman.com.mx/5713-superlarge_default_2x/paquete-de-2-llantas-185/60-r15-84h-hankook-optimo-h426.jpg',
      'https://llantas.jasman.com.mx/5712-superlarge_default_2x/paquete-de-2-llantas-185/60-r15-84h-hankook-optimo-h426.jpg',
    ],
  },
  {
    id: 572,
    reference: '3135190000',
    idShopDefault: 1,
    priceTaxExcluded: 1608.79,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 205/55R16 Continental UltraContact FR  91 V',
    slug: 'llanta-205-55r16-continental-ultracontact-fr-91-v',
    category: 'Llanta de automóvil',
    idImage: 5747,
    legend: '',
    finalPriceTaxExcluded: 1608.79,
    quantity: 2165,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5747-superlarge_default_2x/llanta-205/55r16-continental-ultracontact-fr-91-v.jpg',
      'https://llantas.jasman.com.mx/5745-superlarge_default_2x/llanta-205/55r16-continental-ultracontact-fr-91-v.jpg',
      'https://llantas.jasman.com.mx/5743-superlarge_default_2x/llanta-205/55r16-continental-ultracontact-fr-91-v.jpg',
    ],
  },
  {
    id: 571,
    reference: '2020730',
    idShopDefault: 1,
    priceTaxExcluded: 3232.76,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/85R16 Hankook Dynapro MT2 115/112 Q',
    slug: 'llanta-215-85r16-hankook-dynapro-mt2-115-112-q',
    category: 'Llanta de automóvil',
    idImage: 5684,
    legend: 'Llanta 215/85R16 Hankook Dynapro MT2 115/112 Q',
    finalPriceTaxExcluded: 3232.76,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5684-superlarge_default_2x/llanta-215/85r16-hankook-dynapro-mt2-115/112-q.jpg',
      'https://llantas.jasman.com.mx/5685-superlarge_default_2x/llanta-215/85r16-hankook-dynapro-mt2-115/112-q.jpg',
      'https://llantas.jasman.com.mx/5686-superlarge_default_2x/llanta-215/85r16-hankook-dynapro-mt2-115/112-q.jpg',
    ],
  },
  {
    id: 570,
    reference: '1030595',
    idShopDefault: 1,
    priceTaxExcluded: 2126.72,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 235/75R15 Hankook Kinergy ST 105 T',
    slug: 'llanta-235-75r15-hankook-kinergy-st-105-t',
    category: 'Llanta de automóvil',
    idImage: 5681,
    legend: 'Llanta 235/75R15 Hankook Kinergy ST 105 T',
    finalPriceTaxExcluded: 2126.72,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5681-superlarge_default_2x/llanta-235/75r15-hankook-kinergy-st-105-t.jpg',
      'https://llantas.jasman.com.mx/5682-superlarge_default_2x/llanta-235/75r15-hankook-kinergy-st-105-t.jpg',
      'https://llantas.jasman.com.mx/5683-superlarge_default_2x/llanta-235/75r15-hankook-kinergy-st-105-t.jpg',
    ],
  },
  {
    id: 569,
    reference: '15553030000',
    idShopDefault: 1,
    priceTaxExcluded: 1398.74,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/65R14 Euzkadi Eurodrive 3 86 T',
    slug: 'llanta-185-65r14-euzkadi-eurodrive-3-86-t',
    category: 'Llanta de automóvil',
    idImage: 5679,
    legend: 'Llanta 185/65R14 Euzkadi Eurodrive 3 86 T',
    finalPriceTaxExcluded: 1398.74,
    quantity: 27,
    brand: 'Euzkadi',
    images: [
      'https://llantas.jasman.com.mx/5679-superlarge_default_2x/llanta-185/65r14-euzkadi-eurodrive-3-86-t.jpg',
      'https://llantas.jasman.com.mx/5680-superlarge_default_2x/llanta-185/65r14-euzkadi-eurodrive-3-86-t.jpg',
    ],
  },
  {
    id: 568,
    reference: '4505150000',
    idShopDefault: 1,
    priceTaxExcluded: 3858.93,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 245/75R17 General Tire  Grabber HTS60 OWL 121/118 S',
    slug: 'llanta-245-75r17-general-tire-grabber-hts60-owl-121-118-s',
    category: 'Llanta de automóvil',
    idImage: 5676,
    legend: 'Llanta 245/75R17 General Tire  Grabber HTS60 OWL 121/118 S',
    finalPriceTaxExcluded: 3858.93,
    quantity: 40,
    brand: 'General Tire',
    images: [
      'https://llantas.jasman.com.mx/5676-superlarge_default_2x/llanta-245/75r17-general-tire-grabber-hts60-owl-121/118-s.jpg',
      'https://llantas.jasman.com.mx/5677-superlarge_default_2x/llanta-245/75r17-general-tire-grabber-hts60-owl-121/118-s.jpg',
      'https://llantas.jasman.com.mx/5678-superlarge_default_2x/llanta-245/75r17-general-tire-grabber-hts60-owl-121/118-s.jpg',
    ],
  },
  {
    id: 567,
    reference: '1030519',
    idShopDefault: 1,
    priceTaxExcluded: 2028.43,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/65R17 Hankook Kinergy ST 99 T',
    slug: 'llanta-215-65r17-hankook-kinergy-st-99-t',
    category: 'Llanta de automóvil',
    idImage: 5673,
    legend: 'Llanta 215/65R17 Hankook Kinergy ST 99 T',
    finalPriceTaxExcluded: 2028.43,
    quantity: 9,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5673-superlarge_default_2x/llanta-215/65r17-hankook-kinergy-st-99-t.jpg',
      'https://llantas.jasman.com.mx/5674-superlarge_default_2x/llanta-215/65r17-hankook-kinergy-st-99-t.jpg',
      'https://llantas.jasman.com.mx/5675-superlarge_default_2x/llanta-215/65r17-hankook-kinergy-st-99-t.jpg',
    ],
  },
  {
    id: 566,
    reference: '2020847',
    idShopDefault: 1,
    priceTaxExcluded: 3625.89,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 33X12.50R15 Hankook Dynapro AT2 108 S',
    slug: 'llanta-33x1250r15-hankook-dynapro-at2-108-s',
    category: 'Llanta de automóvil',
    idImage: 5670,
    legend: 'Llanta 33X12.50R15 Hankook Dynapro AT2 108 S',
    finalPriceTaxExcluded: 3625.89,
    quantity: 6,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5670-superlarge_default_2x/llanta-33x12.50r15-hankook-dynapro-at2-108-s.jpg',
      'https://llantas.jasman.com.mx/5671-superlarge_default_2x/llanta-33x12.50r15-hankook-dynapro-at2-108-s.jpg',
      'https://llantas.jasman.com.mx/5672-superlarge_default_2x/llanta-33x12.50r15-hankook-dynapro-at2-108-s.jpg',
    ],
  },
  {
    id: 565,
    reference: '15553100000',
    idShopDefault: 1,
    priceTaxExcluded: 1516.38,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/65R15 Euzkadi Eurodrive 3 88 H',
    slug: 'llanta-185-65r15-euzkadi-eurodrive-3-88-h',
    category: 'Llanta de automóvil',
    idImage: 5668,
    legend: 'Llanta 185/65R15 Euzkadi Eurodrive 3 88 H',
    finalPriceTaxExcluded: 1516.38,
    quantity: 4,
    brand: 'Euzkadi',
    images: [
      'https://llantas.jasman.com.mx/5668-superlarge_default_2x/llanta-185/65r15-euzkadi-eurodrive-3-88-h.jpg',
      'https://llantas.jasman.com.mx/5669-superlarge_default_2x/llanta-185/65r15-euzkadi-eurodrive-3-88-h.jpg',
    ],
  },
  {
    id: 564,
    reference: '4513900000',
    idShopDefault: 1,
    priceTaxExcluded: 5483.36,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 285/65R16 Continental  VanContact 100 131 R',
    slug: 'llanta-285-65r16-continental-vancontact-100-131-r',
    category: 'Llanta de automóvil',
    idImage: 5667,
    legend: 'Llanta 285/65R16 Continental  VanContact 100 131 R',
    finalPriceTaxExcluded: 5483.36,
    quantity: 2,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5667-superlarge_default_2x/llanta-285/65r16-continental-vancontact-100-131-r.jpg',
    ],
  },
  {
    id: 563,
    reference: '4503560000',
    idShopDefault: 1,
    priceTaxExcluded: 2843.97,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 235/75R15 General Tire   Grabber A/TX 109 S',
    slug: 'llanta-235-75r15-general-tire-grabber-a-tx-109-s',
    category: 'Llanta de automóvil',
    idImage: 5664,
    legend: 'Llanta 235/75R15 General Tire   Grabber A/TX 109 S',
    finalPriceTaxExcluded: 2843.97,
    quantity: 82,
    brand: 'General Tire',
    images: [
      'https://llantas.jasman.com.mx/5664-superlarge_default_2x/llanta-235/75r15-general-tire--grabber-a/tx-109-s.jpg',
      'https://llantas.jasman.com.mx/5665-superlarge_default_2x/llanta-235/75r15-general-tire--grabber-a/tx-109-s.jpg',
      'https://llantas.jasman.com.mx/5666-superlarge_default_2x/llanta-235/75r15-general-tire--grabber-a/tx-109-s.jpg',
    ],
  },
  {
    id: 562,
    reference: '1027178',
    idShopDefault: 1,
    priceTaxExcluded: 1555.78,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/65R15 Hankook Kinergy GT 88 H',
    slug: 'llanta-185-65r15-hankook-kinergy-gt-88-h',
    category: 'Llanta de automóvil',
    idImage: 5661,
    legend: 'Llanta 185/65R15 Hankook Kinergy GT 88 H',
    finalPriceTaxExcluded: 1555.78,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5661-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-gt-88-h.jpg',
      'https://llantas.jasman.com.mx/5662-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-gt-88-h.jpg',
      'https://llantas.jasman.com.mx/5663-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-gt-88-h.jpg',
    ],
  },
  {
    id: 561,
    reference: '1021934',
    idShopDefault: 1,
    priceTaxExcluded: 5775,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 285/45R21 Hankook Ventus S1 evo3 SUV 113 Y',
    slug: 'llanta-285-45r21-hankook-ventus-s1-evo3-suv-113-y',
    category: 'Llanta de automóvil',
    idImage: 5658,
    legend: 'Llanta 285/45R21 Hankook Ventus S1 evo3 SUV 113 Y',
    finalPriceTaxExcluded: 5775,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5658-superlarge_default_2x/llanta-285/45r21-hankook-ventus-s1-evo3-suv-113-y.jpg',
      'https://llantas.jasman.com.mx/5659-superlarge_default_2x/llanta-285/45r21-hankook-ventus-s1-evo3-suv-113-y.jpg',
      'https://llantas.jasman.com.mx/5660-superlarge_default_2x/llanta-285/45r21-hankook-ventus-s1-evo3-suv-113-y.jpg',
    ],
  },
  {
    id: 560,
    reference: '1027450',
    idShopDefault: 1,
    priceTaxExcluded: 1964.66,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 205/70R16 Hankook Kinergy PT 97 H',
    slug: 'llanta-205-70r16-hankook-kinergy-pt-97-h',
    category: 'Llanta de automóvil',
    idImage: 5655,
    legend: 'Llanta 205/70R16 Hankook Kinergy PT 97 H',
    finalPriceTaxExcluded: 1964.66,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5655-superlarge_default_2x/llanta-205/70r16-hankook-kinergy-pt-97-h.jpg',
      'https://llantas.jasman.com.mx/5656-superlarge_default_2x/llanta-205/70r16-hankook-kinergy-pt-97-h.jpg',
      'https://llantas.jasman.com.mx/5657-superlarge_default_2x/llanta-205/70r16-hankook-kinergy-pt-97-h.jpg',
    ],
  },
  {
    id: 559,
    reference: '3135300000',
    idShopDefault: 1,
    priceTaxExcluded: 1938.17,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 195/55R16 Continental UltraContact FR  87 T',
    slug: 'llanta-195-55r16-continental-ultracontact-fr-87-t',
    category: 'Llanta de automóvil',
    idImage: 5652,
    legend: 'Llanta 195/55R16 Continental UltraContact FR  87 T',
    finalPriceTaxExcluded: 1938.17,
    quantity: 4,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5652-superlarge_default_2x/llanta-195/55r16-continental-ultracontact-fr-87-t.jpg',
      'https://llantas.jasman.com.mx/5653-superlarge_default_2x/llanta-195/55r16-continental-ultracontact-fr-87-t.jpg',
      'https://llantas.jasman.com.mx/5654-superlarge_default_2x/llanta-195/55r16-continental-ultracontact-fr-87-t.jpg',
    ],
  },
  {
    id: 558,
    reference: '3003438',
    idShopDefault: 1,
    priceTaxExcluded: 4383.44,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 225/70R19.5 Hankook SMaRT FLeX DH35 128/126 N',
    slug: 'llanta-225-70r195-hankook-smart-flex-dh35-128-126-n',
    category: 'Llanta de camión',
    idImage: 5651,
    legend: 'Llanta 225/70R19.5 Hankook SMaRT FLeX DH35 128/126 N',
    finalPriceTaxExcluded: 4383.44,
    quantity: 17,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5651-superlarge_default_2x/llanta-225/70r19.5-hankook-smart-flex-dh35-128/126-n.jpg',
    ],
  },
  {
    id: 557,
    reference: '1014133',
    idShopDefault: 1,
    priceTaxExcluded: 3029.06,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 245/60R18 Hankook Dynapro HP2 105 H',
    slug: 'llanta-245-60r18-hankook-dynapro-hp2-105-h',
    category: 'Llanta de automóvil',
    idImage: 5648,
    legend: 'Llanta 245/60R18 Hankook Dynapro HP2 105 H',
    finalPriceTaxExcluded: 3029.06,
    quantity: 23,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5648-superlarge_default_2x/llanta-245/60r18-hankook-dynapro-hp2-105-h.jpg',
      'https://llantas.jasman.com.mx/5649-superlarge_default_2x/llanta-245/60r18-hankook-dynapro-hp2-105-h.jpg',
      'https://llantas.jasman.com.mx/5650-superlarge_default_2x/llanta-245/60r18-hankook-dynapro-hp2-105-h.jpg',
    ],
  },
  {
    id: 556,
    reference: '3528610000',
    idShopDefault: 1,
    priceTaxExcluded: 2038.74,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 155/60R15 Continental ContiPro Contact 74 T',
    slug: 'llanta-155-60r15-continental-contipro-contact-74-t',
    category: 'Llanta de automóvil',
    idImage: 5645,
    legend: 'Llanta 155/60R15 Continental ContiPro Contact 74 T',
    finalPriceTaxExcluded: 2038.74,
    quantity: 7,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5645-superlarge_default_2x/llanta-155/60r15-continental-contipro-contact-74-t.jpg',
      'https://llantas.jasman.com.mx/5646-superlarge_default_2x/llanta-155/60r15-continental-contipro-contact-74-t.jpg',
      'https://llantas.jasman.com.mx/5647-superlarge_default_2x/llanta-155/60r15-continental-contipro-contact-74-t.jpg',
    ],
  },
  {
    id: 555,
    reference: '1017214',
    idShopDefault: 1,
    priceTaxExcluded: 1542.24,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/45R17 Laufenn S FIT AS 91 W',
    slug: 'llanta-215-45r17-laufenn-s-fit-as-91-w',
    category: 'Llanta de automóvil',
    idImage: 5753,
    legend: '',
    finalPriceTaxExcluded: 1542.24,
    quantity: 4,
    brand: 'Laufenn',
    images: [
      'https://llantas.jasman.com.mx/5753-superlarge_default_2x/llanta-215/45r17-laufenn-s-fit-as-91-w.jpg',
      'https://llantas.jasman.com.mx/5751-superlarge_default_2x/llanta-215/45r17-laufenn-s-fit-as-91-w.jpg',
      'https://llantas.jasman.com.mx/5752-superlarge_default_2x/llanta-215/45r17-laufenn-s-fit-as-91-w.jpg',
    ],
  },
  {
    id: 554,
    reference: '1022797',
    idShopDefault: 1,
    priceTaxExcluded: 2499.14,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/45R18 Hankook Kinergy GT 89 V',
    slug: 'llanta-215-45r18-hankook-kinergy-gt-89-v',
    category: 'Llanta de automóvil',
    idImage: 5642,
    legend: 'Llanta 215/45R18 Hankook Kinergy GT 89 V',
    finalPriceTaxExcluded: 2499.14,
    quantity: 5,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5642-superlarge_default_2x/llanta-215/45r18-hankook-kinergy-gt-89-v.jpg',
      'https://llantas.jasman.com.mx/5643-superlarge_default_2x/llanta-215/45r18-hankook-kinergy-gt-89-v.jpg',
      'https://llantas.jasman.com.mx/5644-superlarge_default_2x/llanta-215/45r18-hankook-kinergy-gt-89-v.jpg',
    ],
  },
  {
    id: 553,
    reference: '3003813',
    idShopDefault: 1,
    priceTaxExcluded: 4473.28,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/75R17.5 Hankook Smart Flex AH35 128/126 M',
    slug: 'llanta-215-75r175-hankook-smart-flex-ah35-128-126-m',
    category: 'Llanta de camión',
    idImage: 5639,
    legend: 'Llanta 215/75R17.5 Hankook Smart Flex AH35 128/126 M',
    finalPriceTaxExcluded: 4473.28,
    quantity: 2,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5639-superlarge_default_2x/llanta-215/75r17.5-hankook-smart-flex-ah35-128/126-m.jpg',
      'https://llantas.jasman.com.mx/5640-superlarge_default_2x/llanta-215/75r17.5-hankook-smart-flex-ah35-128/126-m.jpg',
      'https://llantas.jasman.com.mx/5641-superlarge_default_2x/llanta-215/75r17.5-hankook-smart-flex-ah35-128/126-m.jpg',
    ],
  },
  {
    id: 552,
    reference: '1022056',
    idShopDefault: 1,
    priceTaxExcluded: 1758.62,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/75R14 Hankook Kinergy ST 100 T',
    slug: 'llanta-215-75r14-hankook-kinergy-st-100-t',
    category: 'Llanta de automóvil',
    idImage: 5636,
    legend: 'Llanta 215/75R14 Hankook Kinergy ST 100 T',
    finalPriceTaxExcluded: 1758.62,
    quantity: 18,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5636-superlarge_default_2x/llanta-215/75r14-hankook-kinergy-st-100-t.jpg',
      'https://llantas.jasman.com.mx/5637-superlarge_default_2x/llanta-215/75r14-hankook-kinergy-st-100-t.jpg',
      'https://llantas.jasman.com.mx/5638-superlarge_default_2x/llanta-215/75r14-hankook-kinergy-st-100-t.jpg',
    ],
  },
  {
    id: 551,
    reference: '4508120000',
    idShopDefault: 1,
    priceTaxExcluded: 2317.55,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 27X8.50R14 General Tire  Grabber A/TX  95 Q',
    slug: 'llanta-27x850r14-general-tire-grabber-a-tx-95-q',
    category: 'Llanta de automóvil',
    idImage: 5633,
    legend: 'Llanta 27X8.50R14 General Tire  Grabber A/TX  95 Q',
    finalPriceTaxExcluded: 2317.55,
    quantity: 4,
    brand: 'General Tire',
    images: [
      'https://llantas.jasman.com.mx/5633-superlarge_default_2x/llanta-27x8.50r14-general-tire-grabber-a/tx-95-q.jpg',
      'https://llantas.jasman.com.mx/5634-superlarge_default_2x/llanta-27x8.50r14-general-tire-grabber-a/tx-95-q.jpg',
      'https://llantas.jasman.com.mx/5635-superlarge_default_2x/llanta-27x8.50r14-general-tire-grabber-a/tx-95-q.jpg',
    ],
  },
  {
    id: 550,
    reference: '1030542',
    idShopDefault: 1,
    priceTaxExcluded: 1575.25,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/55R17 Laufenn S FIT AS 94 W',
    slug: 'llanta-215-55r17-laufenn-s-fit-as-94-w',
    category: 'Llanta de automóvil',
    idImage: 5750,
    legend: '',
    finalPriceTaxExcluded: 1575.25,
    quantity: 4,
    brand: 'Laufenn',
    images: [
      'https://llantas.jasman.com.mx/5750-superlarge_default_2x/llanta-215/55r17-laufenn-s-fit-as-94-w.jpg',
      'https://llantas.jasman.com.mx/5748-superlarge_default_2x/llanta-215/55r17-laufenn-s-fit-as-94-w.jpg',
      'https://llantas.jasman.com.mx/5749-superlarge_default_2x/llanta-215/55r17-laufenn-s-fit-as-94-w.jpg',
    ],
  },
  {
    id: 549,
    reference: '4509560000',
    idShopDefault: 1,
    priceTaxExcluded: 3513.82,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 31X10.50R15 Euzkadi Overlander AT2 LRC FR LT 109 Q',
    slug: 'llanta-31x1050r15-euzkadi-overlander-at2-lrc-fr-lt-109-q',
    category: 'Llanta de automóvil',
    idImage: 5631,
    legend: 'Llanta 31X10.50R15 Euzkadi Overlander AT2 LRC FR LT 109 Q',
    finalPriceTaxExcluded: 3513.82,
    quantity: 45,
    brand: 'Euzkadi',
    images: [
      'https://llantas.jasman.com.mx/5631-superlarge_default_2x/llanta-31x10.50r15-euzkadi-overlander-at2-lrc-fr-lt-109-q.jpg',
      'https://llantas.jasman.com.mx/5632-superlarge_default_2x/llanta-31x10.50r15-euzkadi-overlander-at2-lrc-fr-lt-109-q.jpg',
    ],
  },
  {
    id: 548,
    reference: '1029167',
    idShopDefault: 1,
    priceTaxExcluded: 1243.06,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/70R13 Hankook Kinergy ST 86 T',
    slug: 'llanta-185-70r13-hankook-kinergy-st-86-t',
    category: 'Llanta de automóvil',
    idImage: 5628,
    legend: 'Llanta 185/70R13 Hankook Kinergy ST 86 T',
    finalPriceTaxExcluded: 1243.06,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5628-superlarge_default_2x/llanta-185/70r13-hankook-kinergy-st-86-t.jpg',
      'https://llantas.jasman.com.mx/5629-superlarge_default_2x/llanta-185/70r13-hankook-kinergy-st-86-t.jpg',
      'https://llantas.jasman.com.mx/5630-superlarge_default_2x/llanta-185/70r13-hankook-kinergy-st-86-t.jpg',
    ],
  },
  {
    id: 547,
    reference: '1022058',
    idShopDefault: 1,
    priceTaxExcluded: 1464.66,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 185/65R15 Hankook Kinergy ST 88 T',
    slug: 'llanta-185-65r15-hankook-kinergy-st-88-t',
    category: 'Llanta de automóvil',
    idImage: 5625,
    legend: 'Llanta 185/65R15 Hankook Kinergy ST 88 T',
    finalPriceTaxExcluded: 1464.66,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5625-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-st-88-t.jpg',
      'https://llantas.jasman.com.mx/5626-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-st-88-t.jpg',
      'https://llantas.jasman.com.mx/5627-superlarge_default_2x/llanta-185/65r15-hankook-kinergy-st-88-t.jpg',
    ],
  },
  {
    id: 546,
    reference: '1030509',
    idShopDefault: 1,
    priceTaxExcluded: 1926.14,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 215/55R17 Hankook Kinergy ST 94 H',
    slug: 'llanta-215-55r17-hankook-kinergy-st-94-h',
    category: 'Llanta de automóvil',
    idImage: 5622,
    legend: 'Llanta 215/55R17 Hankook Kinergy ST 94 H',
    finalPriceTaxExcluded: 1926.14,
    quantity: 23,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5622-superlarge_default_2x/llanta-215/55r17-hankook-kinergy-st-94-h.jpg',
      'https://llantas.jasman.com.mx/5623-superlarge_default_2x/llanta-215/55r17-hankook-kinergy-st-94-h.jpg',
      'https://llantas.jasman.com.mx/5624-superlarge_default_2x/llanta-215/55r17-hankook-kinergy-st-94-h.jpg',
    ],
  },
  {
    id: 545,
    reference: '3526920000',
    idShopDefault: 1,
    priceTaxExcluded: 1622.19,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 205/55R16 Continental  Premium Contact 2 91 V',
    slug: 'llanta-205-55r16-continental-premium-contact-2-91-v',
    category: 'Llanta de automóvil',
    idImage: 5619,
    legend: 'Llanta 205/55R16 Continental  Premium Contact 2 91 V',
    finalPriceTaxExcluded: 1622.19,
    quantity: 3,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5619-superlarge_default_2x/llanta-205/55r16-continental-premium-contact-2-91-v.jpg',
      'https://llantas.jasman.com.mx/5620-superlarge_default_2x/llanta-205/55r16-continental-premium-contact-2-91-v.jpg',
      'https://llantas.jasman.com.mx/5621-superlarge_default_2x/llanta-205/55r16-continental-premium-contact-2-91-v.jpg',
    ],
  },
  {
    id: 544,
    reference: '1030513',
    idShopDefault: 1,
    priceTaxExcluded: 1930.17,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 205/65R16 Hankook Kinergy ST 95 H',
    slug: 'llanta-205-65r16-hankook-kinergy-st-95-h',
    category: 'Llanta de automóvil',
    idImage: 5616,
    legend: 'Llanta 205/65R16 Hankook Kinergy ST 95 H',
    finalPriceTaxExcluded: 1930.17,
    quantity: 4,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5616-superlarge_default_2x/llanta-205/65r16-hankook-kinergy-st-95-h.jpg',
      'https://llantas.jasman.com.mx/5617-superlarge_default_2x/llanta-205/65r16-hankook-kinergy-st-95-h.jpg',
      'https://llantas.jasman.com.mx/5618-superlarge_default_2x/llanta-205/65r16-hankook-kinergy-st-95-h.jpg',
    ],
  },
  {
    id: 543,
    reference: '4509570000',
    idShopDefault: 1,
    priceTaxExcluded: 2310.28,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 27X8.50R14 Euzkadi  Overlander AT2 RW 6PR LT LRC FR  95 Q',
    slug: 'llanta-27x850r14-euzkadi-overlander-at2-rw-6pr-lt-lrc-fr-95-q',
    category: 'Llanta de automóvil',
    idImage: 5614,
    legend: 'Llanta 27X8.50R14 Euzkadi  Overlander AT2 RW 6PR LT LRC FR  95 Q',
    finalPriceTaxExcluded: 2310.28,
    quantity: 3946,
    brand: 'Euzkadi',
    images: [
      'https://llantas.jasman.com.mx/5614-superlarge_default_2x/llanta-27x8.50r14-euzkadi-overlander-at2-rw-6pr-lt-lrc-fr-95-q.jpg',
      'https://llantas.jasman.com.mx/5615-superlarge_default_2x/llanta-27x8.50r14-euzkadi-overlander-at2-rw-6pr-lt-lrc-fr-95-q.jpg',
    ],
  },
  {
    id: 542,
    reference: '15508610000',
    idShopDefault: 1,
    priceTaxExcluded: 1532.76,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 255/55R16 Continental PowerContact 2 91 V',
    slug: 'llanta-255-55r16-continental-powercontact-2-91-v',
    category: 'Llanta de automóvil',
    idImage: 5611,
    legend: 'Llanta 255/55R16 Continental PowerContact 2 91 V',
    finalPriceTaxExcluded: 1532.76,
    quantity: 198,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5611-superlarge_default_2x/llanta-255/55r16-continental-powercontact-2-91-v.jpg',
      'https://llantas.jasman.com.mx/5612-superlarge_default_2x/llanta-255/55r16-continental-powercontact-2-91-v.jpg',
      'https://llantas.jasman.com.mx/5613-superlarge_default_2x/llanta-255/55r16-continental-powercontact-2-91-v.jpg',
    ],
  },
  {
    id: 541,
    reference: '4509580000',
    idShopDefault: 1,
    priceTaxExcluded: 2580.31,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 235/75/R15 Euzkadi Overlander AT2 RWL 6PR FR  105 S',
    slug: 'llanta-235-75-r15-euzkadi-overlander-at2-rwl-6pr-fr-105-s',
    category: 'Llanta de automóvil',
    idImage: 5609,
    legend: 'Llanta 235/75/R15 Euzkadi Overlander AT2 RWL 6PR FR  105 S',
    finalPriceTaxExcluded: 2580.31,
    quantity: 60,
    brand: 'Euzkadi',
    images: [
      'https://llantas.jasman.com.mx/5609-superlarge_default_2x/llanta-235/75/r15-euzkadi-overlander-at2-rwl-6pr-fr-105-s.jpg',
      'https://llantas.jasman.com.mx/5610-superlarge_default_2x/llanta-235/75/r15-euzkadi-overlander-at2-rwl-6pr-fr-105-s.jpg',
    ],
  },
  {
    id: 540,
    reference: '1022631',
    idShopDefault: 1,
    priceTaxExcluded: 2757.76,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 205/45R17 Hankook Ventus S1 evo3 88 W',
    slug: 'llanta-205-45r17-hankook-ventus-s1-evo3-88-w',
    category: 'Llanta de automóvil',
    idImage: 5606,
    legend: 'Llanta 205/45R17 Hankook Ventus S1 evo3 88 W',
    finalPriceTaxExcluded: 2757.76,
    quantity: 30,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5606-superlarge_default_2x/llanta-205/45r17-hankook-ventus-s1-evo3-88-w.jpg',
      'https://llantas.jasman.com.mx/5607-superlarge_default_2x/llanta-205/45r17-hankook-ventus-s1-evo3-88-w.jpg',
      'https://llantas.jasman.com.mx/5608-superlarge_default_2x/llanta-205/45r17-hankook-ventus-s1-evo3-88-w.jpg',
    ],
  },
  {
    id: 539,
    reference: '3589240000',
    idShopDefault: 1,
    priceTaxExcluded: 1619.83,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 195/65R15 Continental Premium Contact 6 91 H',
    slug: 'llanta-195-65r15-continental-premium-contact-6-91-h',
    category: 'Llanta de automóvil',
    idImage: 5603,
    legend: 'Llanta 195/65R15 Continental Premium Contact 6 91 H',
    finalPriceTaxExcluded: 1619.83,
    quantity: 4,
    brand: 'Continental',
    images: [
      'https://llantas.jasman.com.mx/5603-superlarge_default_2x/llanta-195/65r15-continental-premium-contact-6-91-h.jpg',
      'https://llantas.jasman.com.mx/5604-superlarge_default_2x/llanta-195/65r15-continental-premium-contact-6-91-h.jpg',
      'https://llantas.jasman.com.mx/5605-superlarge_default_2x/llanta-195/65r15-continental-premium-contact-6-91-h.jpg',
    ],
  },
  {
    id: 538,
    reference: '1021366',
    idShopDefault: 1,
    priceTaxExcluded: 1952.49,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 195/60R16 Hankook Kinergy GT 89 H',
    slug: 'llanta-195-60r16-hankook-kinergy-gt-89-h',
    category: 'Llanta de automóvil',
    idImage: 5600,
    legend: 'Llanta 195/60R16 Hankook Kinergy GT 89 H',
    finalPriceTaxExcluded: 1952.49,
    quantity: 41,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5600-superlarge_default_2x/llanta-195/60r16-hankook-kinergy-gt-89-h.jpg',
      'https://llantas.jasman.com.mx/5601-superlarge_default_2x/llanta-195/60r16-hankook-kinergy-gt-89-h.jpg',
      'https://llantas.jasman.com.mx/5602-superlarge_default_2x/llanta-195/60r16-hankook-kinergy-gt-89-h.jpg',
    ],
  },
  {
    id: 537,
    reference: '1024744',
    idShopDefault: 1,
    priceTaxExcluded: 1283.62,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 175/60R15 Hankook Kinergy ST 81 H',
    slug: 'llanta-175-60r15-hankook-kinergy-st-81-h',
    category: 'Llanta de automóvil',
    idImage: 5597,
    legend: 'Llanta 175/60R15 Hankook Kinergy ST 81 H',
    finalPriceTaxExcluded: 1283.62,
    quantity: 91,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5597-superlarge_default_2x/llanta-175/60r15-hankook-kinergy-st-81-h.jpg',
      'https://llantas.jasman.com.mx/5598-superlarge_default_2x/llanta-175/60r15-hankook-kinergy-st-81-h.jpg',
      'https://llantas.jasman.com.mx/5599-superlarge_default_2x/llanta-175/60r15-hankook-kinergy-st-81-h.jpg',
    ],
  },
  {
    id: 536,
    reference: '1021499',
    idShopDefault: 1,
    priceTaxExcluded: 2102.59,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 235/65R16 Hankook Kinergy ST 103 T',
    slug: 'llanta-235-65r16-hankook-kinergy-st-103-t',
    category: 'Llanta de automóvil',
    idImage: 5594,
    legend: 'Llanta 235/65R16 Hankook Kinergy ST 103 T',
    finalPriceTaxExcluded: 2102.59,
    quantity: 71,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5594-superlarge_default_2x/llanta-235/65r16-hankook-kinergy-st-103-t.jpg',
      'https://llantas.jasman.com.mx/5595-superlarge_default_2x/llanta-235/65r16-hankook-kinergy-st-103-t.jpg',
      'https://llantas.jasman.com.mx/5596-superlarge_default_2x/llanta-235/65r16-hankook-kinergy-st-103-t.jpg',
    ],
  },
  {
    id: 535,
    reference: '1024757',
    idShopDefault: 1,
    priceTaxExcluded: 1223.14,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 165/70R14 Hankook Kinergy ST 81 T',
    slug: 'llanta-165-70r14-hankook-kinergy-st-81-t',
    category: 'Llanta de automóvil',
    idImage: 5591,
    legend: 'Llanta 165/70R14 Hankook Kinergy ST 81 T',
    finalPriceTaxExcluded: 1223.14,
    quantity: 90,
    brand: 'Hankook',
    images: [
      'https://llantas.jasman.com.mx/5591-superlarge_default_2x/llanta-165/70r14-hankook-kinergy-st-81-t.jpg',
      'https://llantas.jasman.com.mx/5592-superlarge_default_2x/llanta-165/70r14-hankook-kinergy-st-81-t.jpg',
      'https://llantas.jasman.com.mx/5593-superlarge_default_2x/llanta-165/70r14-hankook-kinergy-st-81-t.jpg',
    ],
  },
  {
    id: 534,
    reference: '4509300000',
    idShopDefault: 1,
    priceTaxExcluded: 3361.21,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: 'Llanta 10R15 Euzkadi All Terrain OWL 6PR LT LRC  109 r',
    slug: 'llanta-10r15-euzkadi-all-terrain-owl-6pr-lt-lrc-109-r',
    category: 'Llanta de automóvil',
    idImage: 5590,
    legend: 'Llanta 10R15 Euzkadi All Terrain OWL 6PR LT LRC  109 r',
    finalPriceTaxExcluded: 3361.21,
    quantity: 58,
    brand: 'Euzkadi',
    images: [
      'https://llantas.jasman.com.mx/5590-superlarge_default_2x/llanta-10r15-euzkadi-all-terrain-owl-6pr-lt-lrc-109-r.jpg',
    ],
  },
];

export const VEHICLE_TYPE_OPTIONS = [
  {
    id: 'Auto',
    label: 'Auto',
    subtitle: 'Sedán & Compacto',
    modelsText: 'Versa · Aveo · March · Vento',
    models: ['Versa', 'Aveo', 'March', 'Vento'],
    sampleMeasures: ['185/65R15', '175/70R14', '185/60R15'],
  },
  {
    id: 'Turismo',
    label: 'Turismo',
    subtitle: 'Confort & Carretera',
    modelsText: 'Sentra · Corolla · Jetta · Civic',
    models: ['Sentra', 'Corolla', 'Jetta', 'Civic', 'Mazda 3'],
    sampleMeasures: ['205/55R16', '195/65R15', '215/55R17'],
  },
  {
    id: 'Deportivo',
    label: 'Deportivo',
    subtitle: 'Alto Desempeño',
    modelsText: 'Mustang · GTI · Cupra · Serie 3',
    models: ['Mustang', 'GTI', 'Cupra', 'Serie 3', 'Camaro'],
    sampleMeasures: ['225/45R17', '215/45R17', '245/40R18'],
  },
  {
    id: 'Camioneta',
    label: 'Camioneta',
    subtitle: 'Crossover & Familiar',
    modelsText: 'CR-V · RAV4 · Tiguan · Seltos',
    models: ['CR-V', 'RAV4', 'Tiguan', 'Seltos', 'Kicks'],
    sampleMeasures: ['215/65R17', '225/65R17', '235/75R15'],
  },
  {
    id: 'SUV',
    label: 'SUV',
    subtitle: 'Full-Size & Premium',
    modelsText: 'Tahoe · Explorer · X5 · Suburban',
    models: ['Tahoe', 'Explorer', 'X5', 'Suburban', 'CX-5'],
    sampleMeasures: ['265/60R18', '285/45R21', '235/60R18'],
  },
  {
    id: 'Light Truck',
    label: 'Light Truck',
    subtitle: 'Pick-Up & 4×4',
    modelsText: 'Hilux · NP300 · Ranger · L200',
    models: ['Hilux', 'NP300', 'Ranger', 'L200', 'Tacoma'],
    sampleMeasures: ['245/75R17', '265/70R17', '31X10.50R15'],
  },
  {
    id: 'Van',
    label: 'Van',
    subtitle: 'Pasajeros & Ruta',
    modelsText: 'Urvan · Hiace · Starex · Odyssey',
    models: ['Urvan', 'Hiace', 'Starex', 'Odyssey', 'Sienna'],
    sampleMeasures: ['195/70R15', '195R15', '165/70R14'],
  },
  {
    id: 'Comercial Ligero',
    label: 'Comercial Ligero',
    subtitle: 'Carga & Flotillas',
    modelsText: 'Sprinter · Transit · Crafter · Kangoo',
    models: ['Sprinter', 'Transit', 'Crafter', 'Kangoo', 'ProMaster'],
    sampleMeasures: ['225/70R19.5', '285/65R16', '215/75R17.5'],
  },
];

export const POPULAR_CAR_MODELS = [
  { id: 'Versa', label: 'Nissan Versa', vehicle: 'Auto', measures: ['185/65R15', '195/65R15', '205/55R16'] },
  { id: 'Aveo', label: 'Chevrolet Aveo', vehicle: 'Auto', measures: ['185/60R15', '185/65R14', '175/70R14'] },
  { id: 'March', label: 'Nissan March', vehicle: 'Auto', measures: ['175/60R15', '165/70R14', '175/70R14'] },
  { id: 'Jetta', label: 'VW Jetta', vehicle: 'Turismo', measures: ['205/55R16', '215/55R17', '195/65R15'] },
  { id: 'Sentra', label: 'Nissan Sentra', vehicle: 'Turismo', measures: ['205/55R16', '215/50R17', '195/65R15'] },
  { id: 'Corolla', label: 'Toyota Corolla', vehicle: 'Turismo', measures: ['205/55R16', '195/65R15', '225/45R17'] },
  { id: 'Civic', label: 'Honda Civic', vehicle: 'Turismo', measures: ['215/50R17', '205/55R16', '215/55R16'] },
  { id: 'Mazda 3', label: 'Mazda 3', vehicle: 'Turismo', measures: ['205/60R16', '215/45R18', '205/55R16'] },
  { id: 'GTI / Cupra', label: 'GTI / Cupra', vehicle: 'Deportivo', measures: ['225/45R17', '225/40R18', '215/45R17'] },
  { id: 'Mustang', label: 'Ford Mustang', vehicle: 'Deportivo', measures: ['235/50R18', '255/40R19', '225/45R17'] },
  { id: 'CR-V', label: 'Honda CR-V', vehicle: 'Camioneta', measures: ['225/65R17', '235/60R18', '215/65R16'] },
  { id: 'RAV4', label: 'Toyota RAV4', vehicle: 'Camioneta', measures: ['225/65R17', '235/55R18', '215/65R17'] },
  { id: 'Tiguan', label: 'VW Tiguan', vehicle: 'Camioneta', measures: ['215/65R17', '235/55R18', '235/50R19'] },
  { id: 'Tahoe', label: 'Tahoe / Explorer', vehicle: 'SUV', measures: ['265/60R18', '265/65R18', '285/45R21', '255/55R20'] },
  { id: 'Hilux', label: 'Toyota Hilux', vehicle: 'Light Truck', measures: ['265/65R17', '245/75R17', '265/70R16', '225/70R17'] },
  { id: 'NP300', label: 'Nissan NP300', vehicle: 'Light Truck', measures: ['255/70R16', '215/85R16', '195R15', '205/75R14'] },
  { id: 'Urvan', label: 'Urvan / Hiace', vehicle: 'Van', measures: ['195R15', '195/70R15', '195/80R15', '165/70R14'] },
  { id: 'Sprinter', label: 'Sprinter / Transit', vehicle: 'Comercial Ligero', measures: ['225/75R16', '235/65R16', '285/65R16', '225/70R19.5', '215/75R17.5'] },
];

function decodeHtmlPlainText(input = '') {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeSpecKey(str = '') {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts structured specification rows from the HTML <table>,
 * bullet benefits from <ul>, and clean intro excerpt from Wix Stores/Products `description`.
 */
export function parseWixDescriptionDetails(html = '') {
  if (!html || typeof html !== 'string') {
    return { excerpt: '', benefits: [], tableSpecs: [], specMap: {} };
  }

  // 1. Extract all <table> rows (Característica -> Especificación)
  const tableSpecs = [];
  const specMap = {};
  const tableBlocks = html.match(/<table[\s\S]*?<\/table>/gi) || [];

  for (const tableHtml of tableBlocks) {
    const trMatches = tableHtml.match(/<tr[\s\S]*?<\/tr>/gi) || [];
    for (const trHtml of trMatches) {
      const cells = [];
      const cellRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
      let cellMatch = cellRegex.exec(trHtml);
      while (cellMatch) {
        cells.push(decodeHtmlPlainText(cellMatch[1]));
        cellMatch = cellRegex.exec(trHtml);
      }

      if (cells.length >= 2) {
        const label = cells[0];
        const value = cells.slice(1).filter(Boolean).join(' · ');
        const normKey = normalizeSpecKey(label);

        if (
          !label ||
          !value ||
          normKey === 'caracteristica' ||
          normKey === 'atributo' ||
          normalizeSpecKey(value) === 'especificacion'
        ) {
          continue;
        }

        tableSpecs.push({ label, value });
        if (!specMap[normKey]) {
          specMap[normKey] = value;
        }
      }
    }
  }

  // 2. Extract clean product benefits (skipping old promotional discount lists)
  const benefits = [];
  const ulBlocks = html.match(/<ul[\s\S]*?<\/ul>/gi) || [];
  for (const ulHtml of ulBlocks) {
    if (/2%\s*de\s*descuento|5%\s*de\s*descuento/i.test(ulHtml)) continue;
    const liMatches = ulHtml.match(/<li[\s\S]*?<\/li>/gi) || [];
    for (const liHtml of liMatches) {
      const text = decodeHtmlPlainText(liHtml);
      if (text && text.length > 8 && benefits.length < 6) {
        benefits.push(text);
      }
    }
    if (benefits.length > 0) break;
  }

  // 3. Extract clean introductory paragraphs before tables/promos
  const beforeTableHtml = html.split(/<h3[^>]*>\s*(?:Beneficios|Especificaciones)/i)[0] || html;
  const paragraphs = [];
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let pMatch = pRegex.exec(beforeTableHtml);
  while (pMatch && paragraphs.length < 2) {
    const text = decodeHtmlPlainText(pMatch[1]);
    if (
      text.length > 40 &&
      !text.includes('Característica') &&
      !/2%\s*de\s*descuento|descuentos no son acumulables/i.test(text)
    ) {
      paragraphs.push(text);
    }
    pMatch = pRegex.exec(beforeTableHtml);
  }

  return {
    excerpt: paragraphs.join(' '),
    benefits,
    tableSpecs,
    specMap,
  };
}

function classifyTireVehicleTypes({
  cleanTitle = '',
  width = '',
  profile = '',
  rim = '',
  speedIndex = '',
  normalizedCategory = '',
  wixCollections = [],
  specMap = {},
  excerptText = '',
}) {
  const matched = new Set();
  const explicitFromWix = [];

  const registerExplicit = (rawToken) => {
    const norm = normalizeSpecKey(rawToken);
    if (!norm || norm === 'all products' || norm === 'bags' || norm === 'totes') return;
    if (norm === 'auto' || norm === 'automovil' || norm === 'sedan') {
      matched.add('Auto');
      explicitFromWix.push('Auto');
    } else if (norm === 'turismo' || norm === 'touring') {
      matched.add('Turismo');
      explicitFromWix.push('Turismo');
    } else if (norm === 'deportivo' || norm === 'sport' || norm === 'uhp') {
      matched.add('Deportivo');
      explicitFromWix.push('Deportivo');
    } else if (norm === 'camioneta' || norm === 'crossover' || norm === 'cuv') {
      matched.add('Camioneta');
      explicitFromWix.push('Camioneta');
    } else if (norm === 'suv') {
      matched.add('SUV');
      explicitFromWix.push('SUV');
    } else if (norm === 'light truck' || norm === 'pickup' || norm === 'pick up' || norm === 'lt') {
      matched.add('Light Truck');
      explicitFromWix.push('Light Truck');
    } else if (norm === 'van') {
      matched.add('Van');
      explicitFromWix.push('Van');
    } else if (norm === 'comercial ligero' || norm === 'comercial' || norm === 'carga') {
      matched.add('Comercial Ligero');
      explicitFromWix.push('Comercial Ligero');
    }
  };

  for (const colName of wixCollections) {
    registerExplicit(colName);
  }

  const customVehicleSpec =
    specMap['tipo de vehiculo'] || specMap['vehiculo'] || specMap['aplicacion'] || '';
  if (customVehicleSpec) {
    customVehicleSpec.split(/[,/·;|]+/).forEach(registerExplicit);
  }

  const combinedText = `${cleanTitle} ${excerptText} ${specMap['segmento'] || ''}`;
  const numWidth = parseFloat(width);
  const numProfile = parseFloat(profile);
  const numRim = parseFloat(String(rim || '').replace('R', ''));
  const speedUpper = String(speedIndex || '').toUpperCase();

  const isVan =
    /\bVan\b|VanContact|ContiVan|Eurovan|Vantra|X FIT Van|Agilis|Transporter|14C\b|15C\b|16C\b|195\s*R\s*15|195\/70\s*R?\s*15/i.test(
      combinedText
    );
  const isCommercial =
    normalizedCategory === 'Llanta de camión' ||
    /17\.5|19\.5|22\.5|Smart Work|SMaRT FLeX|AH11|DH35|6PR|8PR|10PR|12PR|14C\b|15C\b|16C\b|Campera|LTR\b|VanContact|ContiVan|Eurovan|Vantra|X FIT Van|10\s*R\s*15|215\/85|285\/65\s*R?\s*16/i.test(
      combinedText
    );
  const isLightTruck =
    /\bLT\b|LTR\b|LRC|AT2|MT2|A\/T|M\/T|All[- ]Terrain|Overlander|Grabber|Dynapro|Wrangler|KO2|KO3|Destination|LTX|Campera|OWL|245\/75|265\/70|265\/75|255\/70|31X|33X|27X|215\/85|10\s*R\s*15|205\/75R14/i.test(
      combinedText
    );
  const isSuv =
    /\bSUV\b|Primacy SUV|Scorpion|CrossContact|TerrainContact|Latitude|Dueler|Fortera|Dynapro HP|Dynapro HT|Grabber HTS|LTX|orientada a camionetas SUV|285\/45|265\/60|265\/65|255\/55|255\/60|235\/55|235\/60|225\/60|225\/65|215\/65|235\/75|245\/70/i.test(
      combinedText
    );
  const isCamioneta =
    isSuv ||
    /Camioneta|Crossover|Scorpion|Terrain|Dynapro|Grabber|Overlander|Destination|LTX|Dueler|Wrangler|215\/60|215\/65|225\/60|225\/65|235\/55|235\/60|235\/75|245\/70|245\/75|265\/60|265\/65|265\/70|285\/45|31X|33X|27X|205\/75R14/i.test(
      cleanTitle
    );
  const isSport =
    (!isCommercial && !isVan && ['W', 'Y', 'Z'].includes(speedUpper)) ||
    (!isCommercial && !isVan && Number.isFinite(numProfile) && numProfile <= 50 && numRim >= 16) ||
    /Sport|Ventus|S FIT|Potenza|Pilot|Eagle F1|P Zero|Premium\s*Contact|Bravuris/i.test(
      cleanTitle
    );
  const isTouring =
    !isCommercial &&
    !isVan &&
    !(/MT2|M\/T|31X|33X|27X|10\s*R\s*15/i.test(cleanTitle)) &&
    (/Touring|Primacy|UltraContact|PowerContact|ContiPower|Kinergy|Optimo|Ecopia|Advantage|Altimax|Eurodrive|G FIT|Cinturato|Assurance|Energy/i.test(
      cleanTitle
    ) ||
      (Number.isFinite(numProfile) &&
        numProfile >= 50 &&
        numProfile <= 70 &&
        Number.isFinite(numRim) &&
        numRim >= 14 &&
        numRim <= 18));
  const isAuto =
    !isCommercial &&
    !isVan &&
    !isLightTruck &&
    (!Number.isFinite(numWidth) || numWidth <= 235) &&
    (!Number.isFinite(numRim) || (numRim >= 13 && numRim <= 18));

  if (isVan) matched.add('Van');
  if (isCommercial) matched.add('Comercial Ligero');
  if (isLightTruck) matched.add('Light Truck');
  if (isSuv) matched.add('SUV');
  if (isCamioneta) matched.add('Camioneta');
  if (isSport) matched.add('Deportivo');
  if (isTouring) matched.add('Turismo');
  if (isAuto) matched.add('Auto');

  if (matched.size === 0) {
    matched.add('Auto');
  }

  const orderedPriority = [
    'Comercial Ligero',
    'Van',
    'Light Truck',
    'SUV',
    'Deportivo',
    'Camioneta',
    'Turismo',
    'Auto',
  ];

  const primaryVehicleType =
    explicitFromWix[0] ||
    orderedPriority.find((t) => matched.has(t)) ||
    'Auto';

  return {
    vehicleTypes: Array.from(matched),
    primaryVehicleType,
  };
}

// Parse real tire specifications strictly from the CSV product name + live Wix HTML table
export function parseTireSpecs(product) {
  const rawName = product.name || '';
  const cleanTitle = rawName
    .replace(/^copia de\s+/i, '')
    .replace(/^Paquete de 2 Llantas\s+/i, 'Llanta ')
    .trim();

  const specMap = product.wixSpecMap || {};

  let width = null;
  let profile = null;
  let rim = null;
  let measure = null;

  // 1. Standard metric: e.g. 195/65R15, 185/60 R15, 235/75/R15, 225/70R19.5, 285/65 R16C
  const metricMatch = cleanTitle.match(/(\d{3})\s*\/\s*(\d{2})\s*\/?\s*R\s*(\d{2}(?:\.\d)?)/i);
  // 2. Flotation: e.g. 33X12.50R15, 27X8.50R14, 31X10.50R15
  const flotationMatch = cleanTitle.match(/(\d{2}X\d{1,2}\.\d{2})\s*R\s*(\d{2}(?:\.\d)?)/i);
  // 3. Commercial / LT without profile: e.g. 10R15, 195 R15C, 10 R15
  const commercialMatch = cleanTitle.match(/\b(\d{2,3})\s*R\s*(\d{2}(?:\.\d)?)/i);

  if (metricMatch) {
    width = metricMatch[1];
    profile = metricMatch[2];
    rim = `R${metricMatch[3]}`;
    measure = `${width}/${profile}${rim}`;
  } else if (flotationMatch) {
    width = flotationMatch[1].toUpperCase();
    profile = 'Flotación';
    rim = `R${flotationMatch[2]}`;
    measure = `${width}${rim}`;
  } else if (commercialMatch) {
    width = commercialMatch[1];
    profile = 'LT';
    rim = `R${commercialMatch[2]}`;
    measure = `${width}${rim}`;
  }

  // Enrich from Wix <table> if any dimension wasn't matched in title
  if (!measure && specMap['medida']) {
    measure = specMap['medida'].replace(/\s+/g, '').toUpperCase();
  }
  if (!width && specMap['ancho de seccion']) {
    const wMatch = specMap['ancho de seccion'].match(/(\d+(?:\.\d+)?)/);
    if (wMatch) width = wMatch[1];
  }
  if (!profile && specMap['perfil']) {
    profile = specMap['perfil'];
  }
  if (!rim && specMap['diametro del rin']) {
    const rMatch = specMap['diametro del rin'].match(/(\d{2}(?:\.\d)?)/);
    if (rMatch) rim = `R${rMatch[1]}`;
  }

  // Extract load & speed index (e.g. "91 H", "84T", "121/118 S", "128/126 N", "109 r", or from Wix <table>)
  let loadIndex = specMap['indice de carga'] || null;
  let speedIndex = specMap['indice de velocidad'] || null;
  let loadSpeed = null;

  const loadSpeedEndMatch = cleanTitle.match(/\b(\d{2,3}(?:\/\d{2,3})?\s*[A-Z])\s*$/i);
  const loadSpeedInlineMatch = cleanTitle.match(/\b(\d{2,3}(?:\/\d{2,3})?[THVWYQSRNMZ])\b/i);
  if (loadSpeedEndMatch) {
    loadSpeed = loadSpeedEndMatch[1].toUpperCase().replace(/\s+/, ' ');
  } else if (loadSpeedInlineMatch) {
    const raw = loadSpeedInlineMatch[1].toUpperCase();
    loadSpeed = `${raw.slice(0, -1)} ${raw.slice(-1)}`;
  } else if (loadIndex && speedIndex) {
    loadSpeed = `${loadIndex} ${speedIndex.toUpperCase()}`;
  } else if (loadIndex) {
    loadSpeed = loadIndex;
  }

  if (loadSpeed && (!loadIndex || !speedIndex)) {
    const parts = loadSpeed.trim().split(/\s+/);
    if (!loadIndex && parts[0]) loadIndex = parts[0];
    if (!speedIndex && parts[1]) speedIndex = parts[1];
  }

  // Extract model line (prefer clean Wix table 'Modelo / línea' when available)
  let model =
    specMap['modelo / linea'] ||
    cleanTitle
      .replace(/^(Paquete de 2 Llantas|Llanta)\s+/i, '')
      .replace(
        /(\d{3}\s*\/\s*\d{2}\s*\/?\s*R\s*\d{2}(?:\.\d)?C?|\d{2}X\d{1,2}\.\d{2}\s*R\s*\d{2}(?:\.\d)?|\b\d{2,3}\s*R\s*\d{2}(?:\.\d)?C?\b)/i,
        ''
      )
      .replace(/\b(HK|CNT|BS|SL|TL|XL)\b/gi, '')
      .replace(new RegExp(product.brand, 'ig'), '')
      .replace(
        /Hankook|Continental|Euzkadi|General Tire|General|Laufenn|Firestone|Bridgestone|Michelin|Pirelli|Goodyear|BFGoodrich|Barum|Kelly/gi,
        ''
      )
      .replace(/\b\d{2,3}(?:\/\d{2,3})?\s*[THVWYQSRNMZ]\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

  const isPackage = false;
  const normalizedCategory =
    product.category === 'Paquetes' ? 'Llanta de automóvil' : product.category;
  const inStock = product.quantity > 0 && product.finalPriceTaxExcluded > 0;

  // Legacy 3-segment classification preserved for /landing-tienda-preview-copia
  let legacyVehicleType = 'Auto';
  if (
    normalizedCategory === 'Llanta de camión' ||
    /19\.5|17\.5|10R15|VanContact|Vantra|RA08|RA18|AH11|DH35|Smart Work|SMaRT FLeX|6PR|8PR/i.test(
      cleanTitle
    )
  ) {
    legacyVehicleType = 'Camión';
  } else if (
    /SUV|AT2|MT2|HTS60|Grabber|Dynapro|Overlander|All Terrain|285\/45R21|245\/75R17|235\/75|265\/70|31X10|33X12|27X8|205\/75R14/i.test(
      cleanTitle
    )
  ) {
    legacyVehicleType = 'Camioneta';
  }

  const { vehicleTypes, primaryVehicleType } = classifyTireVehicleTypes({
    cleanTitle,
    width,
    profile,
    rim,
    speedIndex,
    normalizedCategory,
    wixCollections: product.wixCollections || [],
    specMap,
    excerptText: product.customExcerpt || '',
  });

  // Match compatible popular car models by exact measure for instant car-model search & filtering
  const normalizedMeasure = String(measure || '').replace(/\s+/g, '').toUpperCase();
  const compatibleModels = POPULAR_CAR_MODELS.filter((cm) =>
    cm.measures.some((m) => m.replace(/\s+/g, '').toUpperCase() === normalizedMeasure)
  ).map((cm) => cm.label);

  const brandExcerpts = {
    Hankook:
      'Compuesto de sílice de alta dispersión desarrollado por Hankook como proveedor técnico oficial de la ABB FIA Formula E World Championship, optimizado para frenado preciso en piso seco y mojado, baja resistencia al rodamiento y máximo confort acústico.',
    Continental:
      'Ingeniería alemana con compuesto SafetySilica y diseño macro-bloque que maximiza el área de contacto en curvas, reduce la distancia de frenado y prolonga el kilometraje útil en ciudad y autopista.',
    Euzkadi:
      'Estructura reforzada de alta resistencia diseñada para las condiciones de los caminos en México, con hombros robustos que protegen contra impactos y brindan tracción confiable en todo terreno.',
    'General Tire':
      'Tecnología estadounidense con carcasa Duragen™ de ultra alta resistencia, ideal para SUVs y Pick-Ups que exigen estabilidad en carretera, capacidad de carga superior y desempeño todo terreno.',
    Laufenn:
      'Línea de alto desempeño respaldada por la ingeniería de Hankook Tire, con dibujo asimétrico de 4 canales longitudinales para evacuación rápida de agua y respuesta deportiva.',
    Firestone:
      'Ingeniería comprobada para caminos exigentes con canales de evacuación hidro-dinámica, excelente kilometraje y tracción constante en ciudad y carretera.',
    Bridgestone:
      'Tecnología japonesa de equipo original con compuestos NanoPro-Tech™ que reducen la generación de calor, optimizan el consumo de combustible y ofrecen frenado superior.',
    Michelin:
      'Compuesto EverGrip™ de última generación que mantiene distancias cortas de frenado en piso mojado y seco desde el primer hasta el último kilómetro de vida útil.',
    Pirelli:
      'Herencia italiana de ultra alto desempeño con perfil optimizado para control milimétrico en curvas, respuesta de dirección inmediata y confort acústico en cabina.',
    Goodyear:
      'Tecnología ActiveBraking y carcasa reforzada que incrementa la huella de contacto bajo frenado intenso y brinda máxima durabilidad.',
    BFGoodrich:
      'Costados CoreGard™ probados en competencia off-road y hombros dentados de tracción agresiva para dominar asfalto, terracería y condiciones severas.',
    Barum:
      'Respaldada por el grupo tecnológico Continental en Europa, combina durabilidad sobresaliente, desgaste uniforme y excelente relación costo-kilómetro.',
    Kelly:
      'Diseño de banda de rodamiento simétrica de larga duración respaldado por la ingeniería de Goodyear para conducción diaria confiable.',
  };

  const defaultExcerpt = `${cleanTitle} (${measure || 'Medida Oficial'}${loadSpeed ? ` · Índice ${loadSpeed}` : ''
    }) para ${primaryVehicleType.toLowerCase()}. ${brandExcerpts[product.brand] || brandExcerpts.Hankook
    }`;

  const excerpt = product.customExcerpt || defaultExcerpt;
  const hasPngCutout =
    typeof product.hasPngCutout === 'boolean' ? product.hasPngCutout : true;
  const cutoutImage =
    product.cutoutImage || `/images/tires/tire-${product.id}.png`;

  const resolvedTableSpecs =
    Array.isArray(product.wixTableSpecs) && product.wixTableSpecs.length > 0
      ? product.wixTableSpecs
      : [
        { label: 'Marca', value: product.brand },
        { label: 'Modelo / línea', value: model || cleanTitle },
        { label: 'Medida', value: measure || 'Estándar' },
        { label: 'Ancho de sección', value: width ? `${width} mm` : '—' },
        { label: 'Perfil', value: profile || '—' },
        {
          label: 'Diámetro del rin',
          value: rim ? `${rim.replace('R', '')} pulgadas (${rim})` : '—',
        },
        { label: 'Índice de carga', value: loadIndex || 'Oficial' },
        { label: 'Índice de velocidad', value: speedIndex || 'Oficial' },
        { label: 'Segmento', value: primaryVehicleType },
        { label: 'Contenido', value: '1 llanta' },
        { label: 'SKU', value: String(product.reference || product.id) },
      ];

  return {
    ...product,
    category: normalizedCategory,
    cleanTitle,
    width,
    profile,
    rim,
    measure,
    loadIndex,
    speedIndex,
    loadSpeed,
    tableWidthLabel: specMap['ancho de seccion'] || (width ? `${width} mm` : '—'),
    tableProfileLabel: specMap['perfil'] || (profile ? `Serie ${profile}` : '—'),
    tableRimLabel: specMap['diametro del rin'] || rim || '—',
    model: model || cleanTitle,
    excerpt,
    benefits: Array.isArray(product.wixBenefits) ? product.wixBenefits : [],
    tableSpecs: resolvedTableSpecs,
    isPackage,
    unitsPerItem: 1,
    inStock,
    hasPngCutout,
    cutoutImage,
    vehicleType: product.isLiveWix ? primaryVehicleType : legacyVehicleType,
    primaryVehicleType,
    vehicleTypes,
    compatibleModels,
    primaryImage: product.images?.[0] || cutoutImage || '/images/service-tires.png',
  };
}

// Map legacy 2-tire bundle IDs from the CSV to their exact single-tire equivalents
export const PACKAGE_TO_SINGLE_ID_MAP = {
  591: 539,
  580: 589,
  579: 547,
  578: 588,
  577: 572,
  576: 586,
  575: 542,
  574: 590,
  573: 587,
};

const EXCLUDED_PACKAGE_IDS = new Set(Object.keys(PACKAGE_TO_SINGLE_ID_MAP).map(Number));

const ALL_SINGLE_TIRES = RAW_PRODUCTOS_MASTER.filter(
  (p) => !EXCLUDED_PACKAGE_IDS.has(p.id)
).map(parseTireSpecs);

// Immutable static catalog snapshot (45 single tires, used by /landing-tienda-preview-copia)
export const STATIC_PRODUCTOS_MASTER = [
  ...ALL_SINGLE_TIRES.filter((p) => p.id === 539),
  ...ALL_SINGLE_TIRES.filter((p) => p.id !== 539),
];

// Live catalog array (starts with STATIC_PRODUCTOS_MASTER and upgrades in-place when Wix Stores/Products resolves)
export const PRODUCTOS_MASTER = [...STATIC_PRODUCTOS_MASTER];

// Lookup map by SKU / reference to preserve local studio cutout IDs & images when matching Wix items
const STATIC_BY_REFERENCE = new Map();
for (const item of STATIC_PRODUCTOS_MASTER) {
  const refKey = String(item.reference || '').trim();
  if (!refKey) continue;
  const existing = STATIC_BY_REFERENCE.get(refKey);
  if (!existing || (!existing.inStock && item.inStock)) {
    STATIC_BY_REFERENCE.set(refKey, item);
  }
}

// Brand-specific official transparent cutouts (1 per brand from official product photography)
export const BRAND_CUTOUT_FALLBACKS = {
  Michelin: '/images/tires/brands/michelin.png',
  BFGoodrich: '/images/tires/brands/bfgoodrich.png',
  Goodyear: '/images/tires/brands/goodyear.png',
  Kelly: '/images/tires/brands/kelly.png',
  Hankook: '/images/tires/brands/hankook.png',
  Laufenn: '/images/tires/brands/laufenn.png',
  Pirelli: '/images/tires/brands/pirelli.png',
  Firestone: '/images/tires/brands/firestone.png',
  Bridgestone: '/images/tires/brands/bridgestone.png',
  Euzkadi: '/images/tires/brands/euzkadi.png',
  Continental: '/images/tires/brands/continental.png',
  'General Tire': '/images/tires/brands/general.png',
  Barum: '/images/tires/brands/barum.png',
};

// Curated studio cutouts by vehicle segment for Wix items that don't yet have a custom photo uploaded in Wix
const STUDIO_CUTOUT_POOLS = {
  Auto: [539, 572, 590, 589, 588, 586, 546, 545, 544, 542, 540, 538, 537, 535, 569, 565, 562],
  Camioneta: [561, 568, 543, 571, 570, 567, 566, 563, 541, 536],
  Camión: [564, 534, 559, 558, 557, 556],
};

export function normalizeBrandName(rawBrand = '', rawName = '') {
  const upper = String(rawBrand || '').trim().toUpperCase();
  if (upper.includes('HANKOOK')) return 'Hankook';
  if (upper.includes('CONTINENTAL')) return 'Continental';
  if (upper.includes('EUZKADI')) return 'Euzkadi';
  if (upper.includes('GENERAL')) return 'General Tire';
  if (upper.includes('LAUFENN')) return 'Laufenn';
  if (upper.includes('FIRESTONE')) return 'Firestone';
  if (upper.includes('BRIDGESTONE')) return 'Bridgestone';
  if (upper.includes('MICHELIN')) return 'Michelin';
  if (upper.includes('PIRELLI')) return 'Pirelli';
  if (upper.includes('GOODYEAR')) return 'Goodyear';
  if (upper.includes('BFGOODRICH')) return 'BFGoodrich';
  if (upper.includes('BARUM')) return 'Barum';
  if (upper.includes('KELLY')) return 'Kelly';

  // Fallback check in title
  const titleUpper = String(rawName || '').toUpperCase();
  if (titleUpper.includes('HANKOOK')) return 'Hankook';
  if (titleUpper.includes('CONTINENTAL')) return 'Continental';
  if (titleUpper.includes('EUZKADI')) return 'Euzkadi';
  if (titleUpper.includes('GENERAL')) return 'General Tire';
  if (titleUpper.includes('LAUFENN')) return 'Laufenn';
  if (titleUpper.includes('FIRESTONE')) return 'Firestone';
  if (titleUpper.includes('BRIDGESTONE')) return 'Bridgestone';
  if (titleUpper.includes('MICHELIN')) return 'Michelin';
  if (titleUpper.includes('PIRELLI')) return 'Pirelli';
  if (titleUpper.includes('GOODYEAR')) return 'Goodyear';
  if (titleUpper.includes('BFGOODRICH')) return 'BFGoodrich';
  if (titleUpper.includes('BARUM')) return 'Barum';
  if (titleUpper.includes('KELLY')) return 'Kelly';
  return rawBrand || 'Hankook';
}

export function normalizeWixStoreProduct(wixItem, index = 0) {
  const sku = String(wixItem.sku || '').trim();
  const localMatch = STATIC_BY_REFERENCE.get(sku);
  const wixDetails = parseWixDescriptionDetails(wixItem.description);
  const brand = normalizeBrandName(
    wixItem.brand || wixDetails.specMap['marca'],
    wixItem.name
  );

  const wixCollections = Array.isArray(wixItem.collections)
    ? wixItem.collections
      .map((col) => (typeof col === 'string' ? col : col?.name))
      .filter(Boolean)
    : [];

  const regularPrice = Number(wixItem.price || 0);
  const activePrice = Number(
    wixItem.discountedPrice && wixItem.discountedPrice > 0
      ? wixItem.discountedPrice
      : regularPrice || localMatch?.finalPriceTaxExcluded || 0
  );

  const quantity =
    typeof wixItem.quantityInStock === 'number'
      ? wixItem.quantityInStock
      : wixItem.inStock
        ? Math.max(localMatch?.quantity || 10, 4)
        : 0;

  const isRealWixMedia = (raw) => {
    if (!raw || typeof raw !== 'string') return false;
    const lower = raw.toLowerCase();
    if (lower.includes('missing-media') || lower.includes('placeholder')) return false;
    return Boolean(formatWixImageUrl(raw, null));
  };

  const wixGalleryUrls = [];
  if (isRealWixMedia(wixItem.mainMedia)) {
    const mainUrl = formatWixImageUrl(wixItem.mainMedia, null);
    if (mainUrl) wixGalleryUrls.push(mainUrl);
  }
  if (Array.isArray(wixItem.mediaItems)) {
    for (const m of wixItem.mediaItems) {
      if (m && typeof m === 'object' && m.type && String(m.type).toLowerCase() !== 'image') {
        continue;
      }
      const rawSrc = typeof m === 'string' ? m : m?.src || m?.url || '';
      if (!isRealWixMedia(rawSrc)) continue;
      const url = formatWixImageUrl(rawSrc, null);
      if (url && !wixGalleryUrls.includes(url)) {
        wixGalleryUrls.push(url);
      }
    }
  }
  const hasUploadedWixMedia = wixGalleryUrls.length > 0;

  // Keep existing numeric ID for flagship/static items so existing URLs (/producto/539, /producto/572, etc.) never break
  const resolvedId = localMatch
    ? localMatch.id
    : /^\d+$/.test(sku)
      ? Number(sku)
      : wixItem._id || `wix-${index + 1000}`;

  const rawTitle = wixItem.name || localMatch?.name || 'Llanta Oficial Jasman';
  const isTruckCategory =
    /19\.5|17\.5|10R15|11R22|295\/80|VanContact|Vantra|RA08|RA18|AH11|DH35|Smart Work|SMaRT FLeX|6PR|8PR|16C|15C/i.test(
      rawTitle
    );

  // Determine fallback studio cutout for Wix items that still have Wix's default placeholder image
  let poolKey = 'Auto';
  if (isTruckCategory) {
    poolKey = 'Camión';
  } else if (
    /SUV|AT2|MT2|HTS60|Grabber|Dynapro|Overlander|All Terrain|Destination|Scorpion|LTX|TerrainContact|285\/45R21|245\/75R17|235\/75|265\/70|265\/65|265\/60|31X10|33X12|27X8|205\/75R14/i.test(
      rawTitle
    )
  ) {
    poolKey = 'Camioneta';
  }

  const pool = STUDIO_CUTOUT_POOLS[poolKey] || STUDIO_CUTOUT_POOLS.Auto;
  const hashSeed = sku
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), index);
  const fallbackStaticId = localMatch ? localMatch.id : pool[hashSeed % pool.length];
  const fallbackStaticItem =
    STATIC_PRODUCTOS_MASTER.find((p) => p.id === fallbackStaticId) ||
    STATIC_PRODUCTOS_MASTER[0];

  const sampleCutoutImage =
    BRAND_CUTOUT_FALLBACKS[brand] ||
    (localMatch
      ? `/images/tires/tire-${localMatch.id}.png`
      : `/images/tires/tire-${fallbackStaticItem.id}.png`);

  const sampleGalleryImages =
    localMatch && Array.isArray(localMatch.images) && localMatch.images.length > 0
      ? localMatch.images
      : fallbackStaticItem.images;

  const isPngUrl = (u) => /\.png(?:$|[?#])/i.test(String(u || ''));
  const useCutoutFirst = hasUploadedWixMedia ? isPngUrl(wixGalleryUrls[0]) : true;
  const cutoutImage = hasUploadedWixMedia ? wixGalleryUrls[0] : sampleCutoutImage;
  const images = hasUploadedWixMedia ? wixGalleryUrls : sampleGalleryImages;

  const parsed = parseTireSpecs({
    id: resolvedId,
    wixId: wixItem._id,
    reference: sku || wixDetails.specMap['sku'] || String(resolvedId),
    idShopDefault: 1,
    priceTaxExcluded: regularPrice || activePrice,
    regularPrice: regularPrice || activePrice,
    ecotaxTaxExcluded: 0,
    idTaxRulesGroup: 1,
    active: 1,
    name: rawTitle,
    slug: wixItem.slug || localMatch?.slug || `llanta-${sku}`,
    category: isTruckCategory ? 'Llanta de camión' : 'Llanta de automóvil',
    idImage: localMatch?.idImage || 0,
    legend: rawTitle,
    finalPriceTaxExcluded: activePrice,
    quantity,
    brand,
    images,
    hasPngCutout: useCutoutFirst,
    cutoutImage,
    sampleFallbackImage: sampleCutoutImage,
    sampleFallbackImages: sampleGalleryImages,
    hasUploadedWixMedia,
    customExcerpt: wixDetails.excerpt || undefined,
    wixBenefits: wixDetails.benefits,
    wixTableSpecs: wixDetails.tableSpecs,
    wixSpecMap: wixDetails.specMap,
    wixCollections,
    isLiveWix: true,
  });

  return parsed;
}

const WIX_CATALOG_EVENT = 'jasman-wix-catalog-updated';
let wixCatalogLoaded = false;
let wixCatalogPromise = null;

function buildSortedWixCatalog(rawWixItems) {
  const normalized = rawWixItems.map((item, idx) =>
    normalizeWixStoreProduct(item, idx)
  );

  // Order: Flagship #539 first, then items with real Wix media / Hero spotlights, then in-stock items
  const priorityIds = new Set([539, 572, 561, 568, 543, 590]);
  normalized.sort((a, b) => {
    if (a.id === 539) return -1;
    if (b.id === 539) return 1;
    const aPriority = priorityIds.has(a.id) ? 1 : 0;
    const bPriority = priorityIds.has(b.id) ? 1 : 0;
    if (aPriority !== bPriority) return bPriority - aPriority;
    if (a.hasUploadedWixMedia !== b.hasUploadedWixMedia) {
      return a.hasUploadedWixMedia ? -1 : 1;
    }
    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    return 0;
  });

  return normalized;
}

// Instant 0ms stale-while-revalidate hydration from session cache (avoids CSV price flash)
(() => {
  const cachedRaw = getCachedWixStoreProductsSync();
  if (Array.isArray(cachedRaw) && cachedRaw.length > 0) {
    const hydrated = buildSortedWixCatalog(cachedRaw);
    PRODUCTOS_MASTER.splice(0, PRODUCTOS_MASTER.length, ...hydrated);
  }
})();

export async function loadWixCatalogProducts({ forceRefresh = false } = {}) {
  if (wixCatalogLoaded && !forceRefresh && PRODUCTOS_MASTER.length > STATIC_PRODUCTOS_MASTER.length) {
    return PRODUCTOS_MASTER;
  }
  if (wixCatalogPromise && !forceRefresh) {
    return wixCatalogPromise;
  }

  wixCatalogPromise = (async () => {
    try {
      const rawWixItems = await getWixStoreProducts({ forceRefresh });
      if (!Array.isArray(rawWixItems) || rawWixItems.length === 0) {
        return PRODUCTOS_MASTER;
      }

      const normalized = buildSortedWixCatalog(rawWixItems);

      PRODUCTOS_MASTER.splice(0, PRODUCTOS_MASTER.length, ...normalized);
      wixCatalogLoaded = true;

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(WIX_CATALOG_EVENT));
        window.dispatchEvent(new CustomEvent('jasman-tienda-sync'));
      }
      return PRODUCTOS_MASTER;
    } catch {
      return PRODUCTOS_MASTER;
    } finally {
      wixCatalogPromise = null;
    }
  })();

  return wixCatalogPromise;
}

export function slugifyProductSegment(text = '') {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildProductSlug(product) {
  if (!product) return '';
  const skuSlug = slugifyProductSegment(product.reference || product.id || '');
  const titleSlug = slugifyProductSegment(product.cleanTitle || product.name || '');
  if (skuSlug && titleSlug) {
    return titleSlug.startsWith(`${skuSlug}-`) ? titleSlug : `${skuSlug}-${titleSlug}`;
  }
  return skuSlug || titleSlug || String(product.id || '');
}

export function getProductPath(product, basePath = '/llantas') {
  const cleanBase = String(basePath || '/llantas').replace(/\/+$/, '');
  const slug = buildProductSlug(product);
  return `${cleanBase}/producto/${slug || product?.id || ''}`;
}

function matchProductInList(list, raw, rawLower, leadingToken) {
  if (!Array.isArray(list) || list.length === 0) return null;

  const exact = list.find(
    (p) =>
      String(p.id) === raw ||
      String(p.reference || '').toLowerCase() === rawLower ||
      String(p.slug || '').toLowerCase() === rawLower ||
      String(p.wixId || '').toLowerCase() === rawLower ||
      buildProductSlug(p) === rawLower
  );
  if (exact) return exact;

  if (leadingToken) {
    const bySkuPrefix = list.find(
      (p) =>
        slugifyProductSegment(p.reference) === leadingToken ||
        String(p.id).toLowerCase() === leadingToken
    );
    if (bySkuPrefix) return bySkuPrefix;
  }

  return list.find((p) => slugifyProductSegment(p.cleanTitle || p.name) === rawLower) || null;
}

export function findCatalogProductById(idOrSlug, { forceStatic = false, products = null } = {}) {
  let decoded = String(idOrSlug || '').trim();
  try {
    decoded = decodeURIComponent(decoded).trim();
  } catch {
    // keep raw string when malformed URI component
  }
  if (!decoded) return null;

  const numericCandidate = Number(decoded);
  const resolved =
    Number.isFinite(numericCandidate) && PACKAGE_TO_SINGLE_ID_MAP[numericCandidate]
      ? String(PACKAGE_TO_SINGLE_ID_MAP[numericCandidate])
      : decoded;
  const rawLower = resolved.toLowerCase();
  const leadingToken = rawLower.split('-')[0] || '';
  const source = Array.isArray(products)
    ? products
    : forceStatic
      ? STATIC_PRODUCTOS_MASTER
      : PRODUCTOS_MASTER;

  return (
    matchProductInList(source, resolved, rawLower, leadingToken) ||
    matchProductInList(STATIC_PRODUCTOS_MASTER, resolved, rawLower, leadingToken) ||
    null
  );
}

export function useWixCatalogProducts({ forceStatic = false } = {}) {
  const [version, setVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(!forceStatic && !wixCatalogLoaded);

  useEffect(() => {
    if (forceStatic) return undefined;

    let mounted = true;
    const handleUpdate = () => {
      if (mounted) {
        setVersion((v) => v + 1);
        setIsLoading(false);
      }
    };

    window.addEventListener(WIX_CATALOG_EVENT, handleUpdate);
    loadWixCatalogProducts().then(() => {
      if (mounted) {
        setVersion((v) => v + 1);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      window.removeEventListener(WIX_CATALOG_EVENT, handleUpdate);
    };
  }, [forceStatic]);

  return useMemo(() => {
    const products = forceStatic ? STATIC_PRODUCTOS_MASTER : [...PRODUCTOS_MASTER];
    const brands = [
      'Todas',
      ...Array.from(new Set(products.map((p) => p.brand).filter(Boolean))),
    ];
    const rims = [
      'Todos',
      ...Array.from(new Set(products.map((p) => p.rim).filter(Boolean))).sort((a, b) => {
        const numA = parseFloat(a.replace('R', ''));
        const numB = parseFloat(b.replace('R', ''));
        return numA - numB;
      }),
    ];
    const widths = [
      'Todos',
      ...Array.from(new Set(products.map((p) => p.width).filter(Boolean))).sort(),
    ];
    const profiles = [
      'Todos',
      ...Array.from(new Set(products.map((p) => p.profile).filter(Boolean))).sort(),
    ];

    return {
      products,
      brands,
      rims,
      widths,
      profiles,
      isWixConnected: !forceStatic && wixCatalogLoaded,
      isLoading,
      version,
    };
  }, [forceStatic, version, isLoading]);
}

// Top requested measures derived from the master catalog (formatted for "205 / 55" + "R16" pills)
export const MOST_REQUESTED_MEASURES = [
  { raw: '205/55R16', prefix: '205 / 55', rim: 'R16' },
  { raw: '185/65R15', prefix: '185 / 65', rim: 'R15' },
  { raw: '195/65R15', prefix: '195 / 65', rim: 'R15' },
  { raw: '175/70R14', prefix: '175 / 70', rim: 'R14' },
  { raw: '185/60R15', prefix: '185 / 60', rim: 'R15' },
  { raw: '235/75R15', prefix: '235 / 75', rim: 'R15' },
  { raw: '215/55R17', prefix: '215 / 55', rim: 'R17' },
  { raw: '245/75R17', prefix: '245 / 75', rim: 'R17' },
  { raw: '215/45R17', prefix: '215 / 45', rim: 'R17' },
  { raw: '225/45R17', prefix: '225 / 45', rim: 'R17' },
  { raw: '195/60R15', prefix: '195 / 60', rim: 'R15' },
  { raw: '285/45R21', prefix: '285 / 45', rim: 'R21' },
];

// Dynamic filter facets derived strictly from the CSV dataset
export const TIENDA_CATEGORIES = ['Todos', 'Llanta de automóvil', 'Llanta de camión'];

export const FEATURED_BRAND_KEYS = [
  'Hankook',
  'Continental',
  'Euzkadi',
  'General Tire',
  'Laufenn',
];

export const TIENDA_BRANDS = [
  'Todas',
  'Hankook',
  'Continental',
  'Firestone',
  'Bridgestone',
  'General Tire',
  'Laufenn',
  'Euzkadi',
  'Michelin',
  'Pirelli',
  'Barum',
  'BFGoodrich',
  'Goodyear',
  'Kelly',
];

export const TIENDA_RIMS = [
  'Todos',
  ...Array.from(new Set(STATIC_PRODUCTOS_MASTER.map((p) => p.rim).filter(Boolean))).sort(
    (a, b) => {
      const numA = parseFloat(a.replace('R', ''));
      const numB = parseFloat(b.replace('R', ''));
      return numA - numB;
    }
  ),
];

export const TIENDA_WIDTHS = [
  'Todos',
  ...Array.from(new Set(STATIC_PRODUCTOS_MASTER.map((p) => p.width).filter(Boolean))).sort(),
];

export const TIENDA_PROFILES = [
  'Todos',
  ...Array.from(new Set(STATIC_PRODUCTOS_MASTER.map((p) => p.profile).filter(Boolean))).sort(),
];

export const TIENDA_MEASURES = Array.from(
  new Set(STATIC_PRODUCTOS_MASTER.map((p) => p.measure).filter(Boolean))
).sort();

// Currency formatter (MXN, noting price_tax_excluded from CSV)
export function formatMXN(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 'Consultar disponibilidad';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

// Brand logos & official metadata available in project (13 Official Store Brands)
export const BRAND_META = {
  Hankook: {
    name: 'Hankook',
    logo: '/images/brands/hankook.png',
    accent: '#EB611B',
  },
  Continental: {
    name: 'Continental',
    logo: '/images/brands/continental.png',
    accent: '#F39200',
  },
  Euzkadi: {
    name: 'Euzkadi',
    logo: '/images/brands/euzkadi.png',
    accent: '#0C5497',
  },
  'General Tire': {
    name: 'General Tire',
    logo: '/images/brands/generaltire.png',
    accent: '#D71920',
  },
  Laufenn: {
    name: 'Laufenn',
    logo: '/images/brands/laufenn.png',
    accent: '#4E267E',
  },
  Firestone: {
    name: 'Firestone',
    logo: '/images/brands/firestone.png',
    accent: '#D71920',
  },
  Bridgestone: {
    name: 'Bridgestone',
    logo: '/images/brands/bridgestone.png',
    accent: '#E60012',
  },
  Michelin: {
    name: 'Michelin',
    logo: '/images/brands/michelin.png',
    accent: '#005BAA',
  },
  Pirelli: {
    name: 'Pirelli',
    logo: '/images/brands/pirelli.png',
    accent: '#D50000',
  },
  Goodyear: {
    name: 'Goodyear',
    logo: '/images/brands/goodyear.png',
    accent: '#23509A',
  },
  BFGoodrich: {
    name: 'BFGoodrich',
    logo: '/images/brands/bfgoodrich.png',
    accent: '#1D428A',
  },
  Barum: {
    name: 'Barum',
    logo: '/images/brands/barum.png',
    accent: '#183571',
  },
  Kelly: {
    name: 'Kelly',
    logo: '/images/brands/kelly.svg',
    accent: '#006838',
  },
};

export const JASMAN_STORE_LOGOS = {
  light: '/images/brands/jasman-tires.png',
  dark: '/images/brands/jasman-tires-white.png',
};

export const ALL_OFFICIAL_MENU_BRANDS = [
  'Michelin',
  'BFGoodrich',
  'Goodyear',
  'Kelly',
  'Hankook',
  'Laufenn',
  'Pirelli',
  'Firestone',
  'Bridgestone',
  'Euzkadi',
  'Continental',
  'General Tire',
  'Barum',
];

function normalizeMeasureSearchToken(raw) {
  const compact = String(raw || '')
    .toLowerCase()
    .trim();
  const match = compact.match(/(\d{3})[\s/-]*(\d{2})[\s/-]*r?(\d{2})/i);
  if (match) {
    return `${match[1]}/${match[2]}r${match[3]}`;
  }
  return '';
}

/**
 * Ranks a catalog product against a search query:
 *  0 = empty query
 *  1 = matched in title / name / measure
 *  2 = matched in secondary non-SKU metadata (brand, model, rim, category, vehicle types, compatible models)
 *  3 = matched only when including SKU / reference
 *  null = no match
 */
export function getProductSearchRank(product, rawQuery) {
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) return 0;

  const lower = trimmed.toLowerCase();
  const compactQuery = lower.replace(/\s+/g, '');
  const normalizedMeasure = normalizeMeasureSearchToken(trimmed);
  const tokens = lower.split(/\s+/).filter(Boolean);

  const matchesField = (rawField) => {
    if (!rawField) return false;
    const fieldLower = String(rawField).toLowerCase();
    const fieldCompact = fieldLower.replace(/\s+/g, '');
    if (fieldCompact.includes(compactQuery)) return true;
    if (normalizedMeasure && fieldCompact.includes(normalizedMeasure)) return true;
    if (
      tokens.length > 1 &&
      tokens.every((tok) => fieldLower.includes(tok) || fieldCompact.includes(tok))
    ) {
      return true;
    }
    return false;
  };

  const titleAndMeasure = [
    product?.cleanTitle,
    product?.name,
    product?.title,
    product?.measure,
  ]
    .filter(Boolean)
    .join(' ');
  if (matchesField(titleAndMeasure)) return 1;

  const vTypesText = Array.isArray(product?.vehicleTypes)
    ? product.vehicleTypes.join(' ')
    : product?.vehicleType || '';
  const compatText = Array.isArray(product?.compatibleModels)
    ? product.compatibleModels.join(' ')
    : '';
  const nonSkuMetadata = [
    titleAndMeasure,
    product?.brand,
    product?.model,
    product?.rim,
    product?.category,
    vTypesText,
    compatText,
  ]
    .filter(Boolean)
    .join(' ');
  if (matchesField(nonSkuMetadata)) return 2;

  const skuField = product?.reference ? `sku ${product.reference}` : '';
  if (skuField && matchesField(`${nonSkuMetadata} ${skuField}`)) return 3;

  return null;
}



