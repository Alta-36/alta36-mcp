'use strict';
// Extrait automatiquement de la vitrine (app.js) par tools/paquet.py : même composition que la page.
const dateFr=d=>new Date(d+'T12:00Z').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
/* Les quatre angles d'attaque, composés à partir des passages rédigés pour chaque compte */
const CANAUX={appel:'Appel',linkedin:'LinkedIn',email:'Email',rdv:'Brief RDV'};
const ORDRE=Object.keys(CANAUX);
const COPIE={appel:'Copier le script',linkedin:'Copier le message',email:'Copier l’email',rdv:'Copier le brief'};
// Qui joindre, selon l'événement : un rôle, jamais un nom.
const ROLES={
  'Hausses de capital':'Le dirigeant qui porte la hausse de capital',
  'Recrutements clés':'Le responsable qui recrute',
  'Reprises de magasins':'Le repreneur du magasin',
  'Reprises de sites':'Le responsable du site repris',
  'Changements de site':'Le responsable du site',
  'Nouvelles boutiques':'Le fondateur',
  'Lancements de boutiques':'Le fondateur',
  'Permis de construire':'Le responsable du projet de construction',
  'Nouveaux marchés':'Le responsable du marché remporté',
  'Nominations':'La nouvelle direction',
  'Transferts de siège':'Le dirigeant'
};
const role=row=>ROLES[row.signal]||'Le dirigeant';
const quand=row=>row.repere+' le '+dateFr(row.date);
const noteLinkedIn=(row,nom='')=>'Bonjour,\n'+row.direct+' '+row.question+(nom?'\n'+nom:'');
// Chaque canal est une suite de blocs [titre, texte]. compact : la version courte du radar.
function blocs(row,canal,nom='',compact=false){
  switch(canal){
    case 'appel':return compact?[
      ['Ouverture','Bonjour, je vous appelle pour une raison précise. '+row.accroche],
      ['Pour conclure',row.question]]:[
      ['Ouverture','Bonjour, je vous appelle pour une raison précise. '+row.accroche],
      ['Pourquoi maintenant',row.enjeu],
      ['Votre proposition',row.offre],
      ['Pour conclure',row.question],
      ['S’il répond « pas maintenant »',row.relance]];
    case 'linkedin':return [['',noteLinkedIn(row,nom)]];
    case 'email':return compact?[['Objet : '+row.objet,'Bonjour,\n'+row.accroche+'\n'+row.offre]]:[['Objet : '+row.objet,Alta36.message(row,nom,'complet')]];
    default:return compact?[
      ['À rencontrer',role(row)],
      ['Votre angle',row.direct]]:[
      ['Le compte',row.nom+' · '+row.fait+', '+quand(row).toLowerCase()],
      ['À rencontrer',role(row)],
      ['Ce qui change pour eux',row.enjeu],
      ['Votre angle',row.direct],
      ['Ce que vous apportez',row.offre],
      ['Argument en réserve',row.relance]];
  }
}
const texteBrut=(row,canal,nom)=>blocs(row,canal,nom).map(([t,x])=>t?t+'\n'+x:x).join('\n\n');
globalThis.Alta36Angles={CANAUX,ORDRE,ROLES,role,quand,noteLinkedIn,blocs,texteBrut};
