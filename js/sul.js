const southAmericaElite = {
  argentina: ["Boca Juniors", "River Plate", "Independiente", "Racing Club", "San Lorenzo", "Estudiantes", "Vélez Sarsfield", "Lanús", "Rosario Central", "Newell's Old Boys"],
  uruguay: ["Peñarol", "Nacional"],
  paraguay: ["Olimpia", "Cerro Porteño", "Libertad", "Guaraní"],
  chile: ["Colo-Colo", "Universidad de Chile", "Universidad Católica"],
  colombia: ["Atlético Nacional", "Millonarios", "América de Cali", "Deportivo Cali", "Junior Barranquilla", "Independiente Santa Fe", "Once Caldas"],
  ecuador: ["LDU Quito", "Barcelona de Guayaquil", "Independiente del Valle", "Emelec"],
  peru: ["Universitario", "Alianza Lima", "Sporting Cristal", "Cienciano"],
  bolivia: ["Bolívar", "The Strongest", "Jorge Wilstermann", "Oriente Petrolero"],
  venezuela: ["Caracas FC", "Deportivo Táchira"]
};
const allSouthAmericanTeams = Object.values(southAmericaElite).flat();
const southGroups = [
  ['argentina','Argentina','ARG','ar',[5,16,11,15,18,8,21,12,17,14]],
  ['uruguay','Uruguai','URU','uy',[2683,2684]],
  ['paraguay','Paraguai','PAR','py',[2675,2671,2670,7385]],
  ['chile','Chile','CHI','cl',[2688,4139,885]],
  ['colombia','Colômbia','COL','co',[5264,5484,8109,2672,4815,5488,2919]],
  ['ecuador','Equador','EQU','ec',[4816,2686,17086,2668]],
  ['peru','Peru','PER','pe',[2685,2680,2673,3372]],
  ['bolivia','Bolívia','BOL','bo',[2681,2687,6054,2682]],
  ['venezuela','Venezuela','VEN','ve',[4811,4818]]
].map(([id,name,badge,flag,logos]) => ({id,name,badge,flag,logos,south:true}));
