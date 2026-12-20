import {assetJson} from './downloads';
type HabitatRow=[string,string,string,string,string];
export const habitats: [string,string,number,number,number][]=[];
export function installHabitats(){
  habitats.splice(0,habitats.length,...assetJson<HabitatRow[]>('habitats.json')
    .map(([name,kind,soil,sea,green]):[string,string,number,number,number]=>[name,kind,parseInt(soil,16),parseInt(sea,16),parseInt(green,16)]));
}
export const heroes = [
  ['Luma',0x29c6c1],['Kai',0xf49b45],['Nina',0xb18cf5],['Theo',0x58a6fa],['Sol',0xf2c754],
  ['Iara',0x49a77e],['Davi',0xe87375],['Yumi',0x758be8]
] as const;
export const vehicles = [
  ['Ariranha',0x20bdb3],['Aurora',0xffa348],['Náutilo',0x728bff],['Ventura',0xe36e9f],
  ['Mandacaru',0x67a950],['Safira',0x4996d4],['Brisa',0xd98af0]
] as const;
export const objects = ['Pinheiro','Palmeira','Árvore redonda','Rocha','Cristal','Coral','Alga','Flor','Bússola','Farol','Casa','Torre','Banco','Caixa','Boia','Ponte','Placa','Barril','Concha','Cogumelo','Cacto','Pedra de gelo','Antena','Painel solar','Turbina','Ninho','Fruto','Sensor'];
export const questions = [
  {topic:'Biologia',q:'Qual parte da planta absorve água do solo?',a:['Raiz','Flor','Folha'],correct:0},
  {topic:'Vida selvagem',q:'Qual animal respira ar na superfície?',a:[' Coral','Golfinho','Estrela-do-mar'],correct:1},
  {topic:'Matemática',q:'Um sensor coleta 3 amostras por minuto. Quantas em 4 minutos?',a:['7','12','16'],correct:1},
  {topic:'Engenharia',q:'Qual estrutura distribui cargas em uma ponte?',a:['Arco','Papel','Folha'],correct:0},
  {topic:'Tecnologia',q:'Qual dispositivo mede a temperatura?',a:['Bússola','Termômetro','Altímetro'],correct:1},
  {topic:'Biologia',q:'Qual processo permite às plantas produzir açúcares com luz?',a:['Fotossíntese','Evaporação','Erosão'],correct:0},
  {topic:'Vida selvagem',q:'Qual destes animais é um mamífero?',a:['Tubarão','Baleia','Atum'],correct:1},
  {topic:'Matemática',q:'Uma equipe mede 18 amostras em 3 grupos iguais. Quantas por grupo?',a:['6','9','3'],correct:0},
  {topic:'Engenharia',q:'Qual peça permite que uma roda gire em torno de um eixo com menor atrito?',a:['Rolamento','Cabo','Painel'],correct:0},
  {topic:'Tecnologia',q:'Qual sensor mede a intensidade da luz?',a:['Termômetro','Fotossensor','Higrômetro'],correct:1},
  {topic:'Biologia',q:'Qual parte da planta transporta água das raízes às folhas?',a:['Pólen','Xilema','Semente'],correct:1},
  {topic:'Vida selvagem',q:'Qual ambiente abriga manguezais?',a:['Estuários costeiros','Geleiras','Desertos frios'],correct:0},
  {topic:'Matemática',q:'Uma rota tem trechos de 7 m, 9 m e 4 m. Qual a distância total?',a:['16 m','20 m','24 m'],correct:1},
  {topic:'Engenharia',q:'Qual forma costuma ajudar a estabilizar uma estrutura de treliça?',a:['Triângulo','Círculo aberto','Linha sem apoio'],correct:0},
  {topic:'Tecnologia',q:'O que um painel fotovoltaico converte em eletricidade?',a:['Luz solar','Som','Pressão'],correct:0},
  {topic:'Biologia',q:'Qual estrutura das células vegetais contém clorofila?',a:['Cloroplasto','Núcleo','Ribossomo'],correct:0},
  {topic:'Vida selvagem',q:'Qual animal costuma viver em água doce?',a:['Capivara','Baleia-azul','Peixe-palhaço'],correct:0},
  {topic:'Matemática',q:'Qual é a média de 4, 6 e 8?',a:['5','6','7'],correct:1},
  {topic:'Engenharia',q:'Qual material é mais adequado para isolar um fio elétrico?',a:['Cobre','Borracha','Alumínio'],correct:1},
  {topic:'Tecnologia',q:'O que um GPS ajuda a determinar?',a:['Posição','Acidez','Temperatura'],correct:0},
];
