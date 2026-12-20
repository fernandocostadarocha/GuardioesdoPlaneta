// Habitat-specific obstacles and observation categories for field activities.
export const fieldProfiles = [
 {barrier:'Rochas costeiras', prop:3, category:'Animais marinhos', yes:['Golfinho','Tartaruga-marinha','Caranguejo'], no:['Capivara','Tucano','Cavalo']},
 {barrier:'Troncos caídos', prop:0, category:'Animais de floresta', yes:['Onça-pintada','Tucano','Preguiça'], no:['Tubarão','Pinguim-imperador','Camelo']},
 {barrier:'Pedras nas dunas', prop:3, category:'Adaptações ao deserto', yes:['Economia de água','Hábitos noturnos','Abrigo em tocas'], no:['Respiração por brânquias','Vida em recifes','Gelo permanente']},
 {barrier:'Caixas na ciclovia', prop:13, category:'Infraestrutura urbana', yes:['Ciclovia','Parque','Calçada'], no:['Recife','Duna natural','Geleira']},
 {barrier:'Blocos no recife', prop:21, category:'Vida do recife', yes:['Coral','Peixe-palhaço','Esponja-do-mar'], no:['Cacto','Lobo-guará','Pinguim-imperador']},
 {barrier:'Blocos de gelo', prop:21, category:'Ambientes frios', yes:['Tundra','Geleira','Oceano polar'], no:['Deserto quente','Savana','Recife tropical']},
 {barrier:'Troncos no rio', prop:17, category:'Vida de água doce', yes:['Capivara','Tambaqui','Jacaré-açu'], no:['Baleia-azul','Coral-marinho','Tubarão-branco']},
 {barrier:'Rochas da savana', prop:3, category:'Animais de savana africana', yes:['Girafa','Zebra','Elefante-africano'], no:['Urso-polar','Pinguim-imperador','Polvo']},
 {barrier:'Recifes rasos', prop:5, category:'Elementos costeiros', yes:['Praia','Baía','Duna'], no:['Geleira continental','Cânion submarino profundo','Pico alpino']},
 {barrier:'Materiais na rua', prop:13, category:'Mobilidade sustentável', yes:['Bicicleta','Trem elétrico','Caminhada'], no:['Helicóptero turístico','Carro a gasolina','Lancha a diesel']},
 {barrier:'Cristais submarinos', prop:4, category:'Organismos marinhos', yes:['Anêmona','Estrela-do-mar','Cavalo-marinho'], no:['Samambaia','Cacto','Tucano']},
 {barrier:'Cristais de gelo', prop:21, category:'Formações geladas', yes:['Geleira','Floe','Neve'], no:['Duna tropical','Manguezal','Recife de coral']},
 {barrier:'Rochas vulcânicas', prop:3, category:'Rochas vulcânicas', yes:['Basalto','Obsidiana','Pomes'], no:['Gelo','Coral','Areia molhada']},
 {barrier:'Raízes no mangue', prop:0, category:'Vida do manguezal', yes:['Caranguejo-uçá','Garça','Mangue-vermelho'], no:['Cacto','Camelo','Pinguim']},
 {barrier:'Cristais do vale', prop:4, category:'Minerais cristalinos', yes:['Quartzo','Ametista','Calcita'], no:['Madeira','Neve','Coral vivo']},
 {barrier:'Pedras dos campos', prop:3, category:'Campos de altitude', yes:['Gramíneas','Neblina','Solo raso'], no:['Recife profundo','Duna submarina','Gelo marinho']},
] as const;
