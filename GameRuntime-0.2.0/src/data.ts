import {assetJson} from './downloads';
type HabitatRow=[string,string,string,string,string];
export const habitats: [string,string,number,number,number][]=[];
export function installHabitats(){
  habitats.splice(0,habitats.length,...assetJson<HabitatRow[]>('habitats.json')
    .map(([name,kind,soil,sea,green]):[string,string,number,number,number]=>[name,kind,parseInt(soil,16),parseInt(sea,16),parseInt(green,16)]));
}
export const heroes = [
  ['Luma',0x29c6c1],['Kai',0xf49b45],['Nina',0xb18cf5],['Theo',0x58a6fa],['Sol',0xf2c754]
] as const;
export const vehicles = [
  ['Ariranha',0x20bdb3],['Aurora',0xffa348],['Náutilo',0x728bff],['Ventura',0xe36e9f]
] as const;
export const objects = ['Pinheiro','Palmeira','Árvore redonda','Rocha','Cristal','Coral','Alga','Flor','Bússola','Farol','Casa','Torre','Banco','Caixa','Boia','Ponte','Placa','Barril','Concha','Cogumelo','Cacto','Pedra de gelo','Antena','Painel solar','Turbina','Ninho','Fruto','Sensor'];
export const questions = [
  {topic:'Biologia',q:'Qual parte da planta absorve água do solo?',a:['Raiz','Flor','Folha'],correct:0},
  {topic:'Vida selvagem',q:'Qual animal respira ar na superfície?',a:[' Coral','Golfinho','Estrela-do-mar'],correct:1},
  {topic:'Matemática',q:'Um sensor coleta 3 amostras por minuto. Quantas em 4 minutos?',a:['7','12','16'],correct:1},
  {topic:'Engenharia',q:'Qual estrutura distribui cargas em uma ponte?',a:['Arco','Papel','Folha'],correct:0},
  {topic:'Tecnologia',q:'Qual dispositivo mede a temperatura?',a:['Bússola','Termômetro','Altímetro'],correct:1},
];
