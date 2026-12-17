'use strict';
globalThis.Alta36 = (() => {
  const offres=globalThis.extraitAlta36;
  const connus={
    'coudac.com':['ads','Coudac'], 'dubillon.fr':['enseignes','Dubillon'],
    'groupedubillon.fr':['enseignes','Dubillon'], 'groupedubillon.com':['enseignes','Dubillon'],
    'innovationsas.fr':['enseignes','Innovation'], 'cobatec.fr':['toiture','Cobatec'],
    'axelor.com':['erp','Axelor'], 'odoo.com':['erp','Odoo'], 'sage.com':['erp','Sage'],
    'cegid.com':['erp','Cegid'], 'dolisim.fr':['erp','DoliSim'], 'oslo.fr':['erp','Oslo'],
    'ebp.com':['erp','EBP'], 'sylob.com':['erp','Sylob'], 'sap.com':['erp','SAP'],
    'datashake.fr':['ads','datashake'], 'ads-up.fr':['ads','Ad’s up'], 'primelis.com':['ads','Primelis'],
    'yumens.fr':['ads','Yumens'], 'alta36.com':['prospection','Alta36'],
    'dachser.fr':['logistique','Dachser'],
    'geodis.com':['logistique','Geodis'], 'fiteco.com':['compta','Fiteco']
  };
  const mots=[
    ['prospection',/prospect|prise de rendez vous|generation de leads/],
    ['erp',/\berp\b|progiciel|gestion (des stocks|commerciale)|logiciel de gestion|logiciel erp/],
    ['enseignes',/enseigne(?!ment)|devanture|signaletique|vitrophanie|store banne/],
    ['toiture',/toiture|couvreur|couverture industrielle|bardage|etancheite/],
    ['ads',/\bads\b|paid (media|social)|agence (de )?(pub|sea|acquisition)|publicit|achat media|media buying|acquisition payante/],
    ['compta',/comptab|expert compta|expertise compta/],
    ['informatique',/infogerance|cybersecurite|informatique|securite reseau/],
    ['logistique',/transport|logistique|affretement|livraison|messagerie express/]
  ];
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
  const trade=s=>mots.find(([,re])=>re.test(fold(s)))?.[0];
  const signatures=new Map(Object.values(connus).map(([k,name])=>[fold(name),{key:k,name}]));
  function parse(raw){
    const value=raw.trim();
    const token=value.match(/(?:^|\s)((?:https?:\/\/)?(?:[\p{Letter}0-9-]+\.)+[\p{Letter}]{2,}(?:[/?#][^\s]*)?)(?=\s|$)/iu);
    if(!token){
      if(/@|:\/\/|[<>]|\d+\.\d+\.\d+\.\d+/.test(value))throw Error('Indiquez un domaine comme dubillon.fr ou décrivez votre métier.');
      return {host:'',description:value};
    }
    const url=new URL(/^https?:/i.test(token[1])?token[1]:'https://'+token[1]);
    const host=url.hostname.replace(/^www\./,'');
    if(host.length>253||host.split('.').some(s=>s.length>63||s.startsWith('-')||s.endsWith('-')))throw Error('Ce domaine semble incomplet.');
    return {host,description:value.replace(token[1],'').trim()};
  }
  // Un nom d'entreprise connu, tapé seul (« Coudac », « dubillon »), suffit à lancer la recherche.
  const known=s=>signatures.get(fold(s))||[...signatures.entries()].find(([k])=>k.length>=4&&fold(s).split(' ').includes(k))?.[1];
  async function lookup(host){
    if(!globalThis.indexAlta36||!globalThis.crypto?.subtle)return {};
    const [profiles,index]=indexAlta36;
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(host))).slice(0,8);
    const hash=Array.from(digest,c=>c.toString(16).padStart(2,'0')).join('');
    let lo=0,hi=index.length/20-1;
    while(lo<=hi){
      const mid=(lo+hi)>>1,offset=mid*20;
      const sample=index.slice(offset,offset+16);
      if(sample===hash){
        const [key,sectors,origin]=profiles[parseInt(index.slice(offset+16,offset+20),16)];
        return {key,sectors,origin,hash};
      }
      if(sample<hash)lo=mid+1;else hi=mid-1;
    }
    return {hash};
  }
  const brand=host=>{
    const base=(host||'').split('.').slice(-2,-1)[0]||'';
    return base?base.charAt(0).toUpperCase()+base.slice(1):'';
  };
  async function identify(raw,forced){
    const {host,description}=parse(raw);
    let main=host,info=main?await lookup(main):{};
    while(!info.sectors&&!connus[main]&&main.split('.').length>2){
      main=main.slice(main.indexOf('.')+1);
      info=await lookup(main);
    }
    const preset=connus[main];
    const label=host?null:known(description);
    const key=forced||trade(description)||preset?.[0]||label?.key||info.key||trade(main.split('.')[0]);
    const name=preset?.[1]||label?.name||brand(main);
    const picked=forced||trade(description);
    const mode=picked?'déclaré':preset||label?'exemple':info.key?info.origin:'domaine';
    const prefix=fold(main.split('.')[0]).replaceAll(' ','');
    const deny=r=>{
      const buyer=fold(r.nom).replaceAll(' ','');
      return Boolean(r.empreinte&&info.hash===r.empreinte||info.sectors?.includes(r.secteur)||
        prefix.length>=4&&(prefix===buyer||prefix===buyer.replace(/france$/,'')));
    };
    if(!Object.hasOwn(offres,key))return {key:null,host,mode,name};
    const {metier,activite,exclusions,lignes}=offres[key];
    const rows=lignes.filter(r=>!deny(r)).slice(0,10);
    return {key,mode,name,metier,activite,exclusions,host,rows,signals:[...new Set(rows.map(r=>r.signal))]};
  }

  // Les cinq versions d'un même email, composées à partir des passages rédigés pour chaque cas.
  const versions={
    complet:'Version complète', direct:'Plus direct', court:'En 3 lignes', relance:'Relance par email', linkedin:'Message LinkedIn'
  };
  function message(row,name='',kind='complet'){
    const sign=name?'\n\n'+name:'';
    if(kind===true)kind='court';
    if(!kind)kind='complet';
    switch(kind){
      case 'direct': return 'Bonjour,\n\n'+row.direct+' '+row.question+sign;
      case 'court': return 'Bonjour,\n\n'+[row.accroche,row.offre,row.question].join('\n')+sign;
      case 'relance': return 'Bonjour,\n\nJe reviens vers vous au sujet de mon email « '+row.objet+' ». '+row.relance+'\n\n'+row.question+sign;
      case 'linkedin': return 'Bonjour, je vous ai envoyé un email cette semaine, « '+row.objet+' ». '+row.relance+' '+row.question+(name?'\n'+name:'');
      default: return 'Bonjour,\n\n'+row.accroche+' '+row.enjeu+'\n\n'+row.offre+' '+row.question+sign;
    }
  }

  // Familles de signaux reconnues dans la conversation.
  const familles={
    capital:{re:/lev(e|ee|ees|er|ent|ant)s? (des |de )?fonds|levee|\bleve\b|capital|financ|investiss|argent frais|tour de table/,
      signaux:['Hausses de capital'],un:'a augmenté son capital',plusieurs:'ont augmenté leur capital',aucune:'n’a augmenté son capital',titre:'Celles qui lèvent des fonds'},
    recrutement:{re:/recrut|embauch|\bpostes?\b|offres? d emploi/,signaux:['Recrutements clés'],un:'recrute',plusieurs:'recrutent',aucune:'ne recrute',titre:'Celles qui recrutent'},
    reprise:{re:/repris|reprise|rachat|rachet|cession|change(nt)? de mains|reprennent|reprend/,signaux:['Reprises de magasins','Reprises de sites','Changements de site'],
      un:'change de mains',plusieurs:'changent de mains',aucune:'ne change de mains',titre:'Celles qui changent de mains'},
    ouverture:{re:/ouvr|ouverture|nouvelles? boutiques?|nouveaux? magasins?|creation|cree|lance|lancement/,signaux:['Nouvelles boutiques','Lancements de boutiques'],
      un:'ouvre ou lance une activité',plusieurs:'ouvrent ou lancent une activité',aucune:'n’ouvre de boutique',titre:'Celles qui ouvrent'},
    permis:{re:/permis|construi|chantier|batiment neuf|nouveaux locaux|locaux/,signaux:['Permis de construire'],un:'a obtenu un permis',plusieurs:'ont obtenu un permis',aucune:'n’a obtenu de permis',titre:'Celles qui construisent'},
    marche:{re:/marches?\b|appels? d offres?|contrats? publics?|remport|gagn/,signaux:['Nouveaux marchés'],un:'a remporté un marché',plusieurs:'ont remporté un marché',aucune:'n’a remporté de marché',titre:'Celles qui gagnent un marché'},
    nomination:{re:/nomin|nouve(au|lle)s? (dirigeant|direction|directeur|president)|change(nt)? de direction|dirigeant/,signaux:['Nominations'],
      un:'a changé de direction',plusieurs:'ont changé de direction',aucune:'n’a changé de direction',titre:'Celles qui changent de direction'},
    transfert:{re:/transf|demenag|siege|nouvelle adresse|nouveaux bureaux/,signaux:['Transferts de siège','Changements de site'],un:'change d’adresse',plusieurs:'changent d’adresse',aucune:'ne change d’adresse',titre:'Celles qui déménagent'}
  };
  const familleDe=signal=>Object.entries(familles).find(([,f])=>f.signaux.includes(signal))?.[0];
  const mot=/^(optique|garage|france|groupe|atelier|laboratoire|service|services|distribution|assistance|vision|events|sas|sarl|au|du|des|de|la|le|les|l)$/;
  // Lecture d'une consigne : version demandée, entreprise visée, famille de signaux.
  function intent(text,rows=[]){
    const q=fold(text);
    const out={};
    if(!q)return out;
    if(/linked ?in/.test(q))out.version='linkedin';
    else if(/relan|follow|suivi de mail|deuxieme mail|second mail/.test(q))out.version='relance';
    else if(/\b(3|trois) (lignes|phrases)\b|plus court|raccourc|plus bref|version courte|\bcourt\b|resume/.test(q))out.version='court';
    else if(/plus direct|\bdirect|cash|franc\b|droit au but|percutant|sans detour|plus simple/.test(q))out.version='direct';
    else if(/complet|plus long|version longue|original|premiere version|developpe/.test(q))out.version='complet';
    if(/pourquoi|explique|justifie|raison|qu est ce qui|comment tu sais/.test(q))out.pourquoi=true;
    if(/\b(suivant|suivante|prochaine|prochain|next)\b|une autre entreprise|autre piste|autre entreprise/.test(q))out.suivant=true;
    if(/\b(toutes|tout voir|toute la liste|les 10|les dix|liste complete|toutes les pistes|voir tout)\b/.test(q))out.liste=true;
    if(/^(recommencer|nouvelle recherche|effacer|reset)/.test(q))out.reset=true;
    if(/^(merci|super|parfait|top|genial|bravo|ok merci)/.test(q))out.merci=true;
    if(/copie|copier/.test(q))out.copier=true;
    if(/ecri|redige|prepare|email|mail|message/.test(q)&&!out.version)out.ecrire=true;
    for(const [k,f] of Object.entries(familles)){
      if(f.re.test(q)&&!(k==='ouverture'&&/lance la|relan/.test(q))){out.famille=k;break}
    }
    const n=q.match(/\b(?:la |le |numero |n )?(10|[1-9])(?:e|eme|er|ere)?\b/);
    if(n&&!/(3|trois) (lignes|phrases)/.test(q))out.rang=Number(n[1]);
    const mots=q.split(' ');
    const row=rows.find(r=>{
      const nom=fold(r.nom);
      if(q.includes(nom))return true;
      const tokens=nom.split(' ').filter(t=>t.length>=4&&!mot.test(t));
      return tokens.length&&tokens.some(t=>mots.includes(t));
    });
    if(row)out.ligne=row;
    return out;
  }
  function pourquoi(row,metier){
    return {fait:row.fait,date:row.date,repere:row.repere,enjeu:row.enjeu,offre:row.offre,metier};
  }
  return {offres,identify,trade,fold,message,parse,known,intent,familles,familleDe,versions,pourquoi,connus};
})();
