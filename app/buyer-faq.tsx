import {useLanguage} from "./language";

const questions = {
 en: [
  ["Where can I currently look for a holiday home?", "The current developer-backed collection covers Spain. Contact us about your search in Portugal. Search by town or region, or choose Show map to explore the locations."],
  ["How do I check the price of a particular home?", "Open the project, choose the layout you’re interested in and send us an enquiry. We’ll ask the developer to confirm the price, availability and any extra costs for that home."],
  ["How current is the availability list?", "Each project identifies the supplied price documents and the date we reviewed them. These are document snapshots. Ask us to confirm the status of the specific home before reserving. Document dates are shown in each project. Older documents may conflict with newer summaries."],
  ["How close is the beach, and can I get there without a car?", "Open the Area guide for the development. It includes a nearby beach, public transport information and routes to and from the airport. Distances are measured from the town centre. We can check the route from the specific home you’re considering."],
  ["How can I review a home off-plan?", "Tell us which project you’re considering and include the unit reference if you have it. We’ll ask the developer for the floor plan, specifications, payment schedule and expected completion date so you can review them before you reserve."]
 ],
 sv: [
  ["Var kan jag leta efter en semesterbostad?", "I katalogen hittar du nybyggda bostäder i Spanien. Sök på en ort eller region, eller öppna kartan och markera ett område. Söker du i Portugal kan du kontakta oss och berätta vad du letar efter."],
  ["Hur får jag veta priset för en viss bostad?", "Öppna projektet, välj den planlösning du är intresserad av och skicka en förfrågan. Vi ber utvecklaren bekräfta priset, om bostaden är ledig och vilka kostnader som tillkommer."],
  ["Hur aktuell är tillgängligheten?", "På projektsidan ser du vilket underlag uppgifterna kommer från och när vi gick igenom det. En bostad kan ha reserverats sedan dess. Be oss kontrollera med utvecklaren innan du bestämmer dig."],
  ["Hur långt är det till stranden och går det att resa utan bil?", "Öppna projektets områdesguide för att se stranden, kollektivtrafiken och resvägen till och från flygplatsen. På katalogens karta räknas avstånden från ortens centrum. Fråga oss gärna om resvägen från en viss bostad."],
  ["Hur kan jag bedöma en bostad som ännu inte är byggd?", "Ange projektet och gärna vilken bostad du överväger. Vi ber utvecklaren om planritning, teknisk beskrivning, betalningsplan och beräknat färdigställande så att du kan gå igenom underlaget före en reservation."]
 ],
 nl: [
  ["Waar kan ik op dit moment een vakantiewoning zoeken?", "Het huidige aanbod uit ontwikkelaarsdocumenten ligt in Spanje. Neem contact op voor je zoektocht in Portugal. Zoek op plaats of regio, of kies Toon kaart om de locaties te bekijken."],
  ["Hoe controleer ik de prijs van een specifieke woning?", "Open het project, kies de gewenste indeling en stuur ons je aanvraag. We vragen de ontwikkelaar om de prijs, de beschikbaarheid en eventuele bijkomende kosten voor die woning te bevestigen."],
  ["Hoe actueel is de beschikbaarheid?", "Bij projecten met een prijslijst van de ontwikkelaar staat de laatste importdatum op het tabblad Prijslijst. Een woning kan tussentijds gereserveerd worden. Vraag ons daarom vóór een reservering om bevestiging. Documentdata staan bij elk project. Oudere documenten kunnen afwijken van nieuwe overzichten."],
  ["Hoe ver is het strand en kan ik er zonder auto komen?", "Open het tabblad Omgeving. Daar vind je een strand in de buurt, informatie over het openbaar vervoer en routes van en naar de luchthaven. De afstanden zijn gemeten vanaf het centrum. We kunnen de route vanaf de woning die je op het oog hebt voor je nagaan."],
  ["Hoe beoordeel ik een woning op tekening?", "Laat ons weten om welk project het gaat en vermeld de woningcode als je die hebt. We vragen de ontwikkelaar om de plattegrond, de technische omschrijving, het betalingsschema en de verwachte opleverdatum. Zo kun je alles bekijken voordat je reserveert."]
 ],
 es:[
 ["¿Dónde puedo buscar una casa de vacaciones?","El catálogo actual incluye proyectos documentados en España. Busca una localidad o dibuja una zona en el mapa. Si buscas en Portugal, cuéntanos qué necesitas."],
 ["¿Cómo confirmo el precio de una vivienda?","Elige proyecto y distribución y envíanos tu consulta. Pediremos al promotor precio, disponibilidad y gastos de esa unidad."],
 ["¿Está actualizada la disponibilidad?","Cada ficha indica sus documentos y fecha de revisión. Una vivienda puede haberse reservado después. Confirma su estado antes de decidir."],
 ["¿A qué distancia está la playa? ¿Hay transporte público?","Consulta la guía de la zona para ver rutas de playa, aeropuerto y transporte público. El mapa toma el centro de la localidad como referencia; pregunta por el recorrido desde la vivienda."],
 ["¿Qué puedo revisar antes de comprar sobre plano?","Pide el plano de la unidad, memoria de calidades, calendario de pagos y fecha de entrega prevista antes de reservar."]],
 fr:[
 ["Où chercher une résidence de vacances ?","Le catalogue actuel présente des projets documentés en Espagne. Recherchez une ville ou tracez une zone sur la carte. Pour le Portugal, précisez-nous vos souhaits."],
 ["Comment confirmer le prix d’un logement ?","Choisissez le programme et la configuration. Nous demandons au promoteur le prix, les frais et la disponibilité du lot concerné."],
 ["La liste des disponibilités est-elle à jour ?","Chaque fiche indique ses sources et leur date de vérification. Un lot peut avoir été réservé depuis. Faites confirmer son statut avant de décider."],
 ["La plage est-elle proche et accessible sans voiture ?","Le guide du quartier détaille plage, transports et trajets vers l’aéroport. La carte part du centre-ville ; demandez le trajet depuis le logement."],
 ["Comment évaluer un logement sur plan ?","Demandez le plan du lot, la notice, les échéances et la date de livraison prévue avant de réserver."]],
 pt:[
 ["Onde posso procurar uma casa de férias?","O catálogo atual apresenta projetos documentados em Espanha. Pesquise uma localidade ou desenhe uma zona no mapa. Se procura em Portugal, diga-nos o que pretende."],
 ["Como confirmo o preço de uma casa?","Escolha o empreendimento e a tipologia e envie o pedido. Pedimos ao promotor o preço, os custos adicionais e a disponibilidade daquela fração."],
 ["A disponibilidade está atualizada?","Cada ficha indica os documentos e a data de revisão. Uma fração pode entretanto ter sido reservada. Confirme a situação antes de decidir."],
 ["A praia fica perto e há transportes públicos?","Consulte no guia da zona a praia, os transportes e percursos até ao aeroporto. O mapa parte do centro da localidade; pergunte pelo trajeto a partir do imóvel."],
 ["Como avalio uma casa em planta?","Antes de reservar, peça a planta da fração, a memória descritiva, o calendário de pagamentos e a data prevista de conclusão."]]

};

export function BuyerFaq(){
 const {lang,tr}=useLanguage();
 return <section id="faq" className="buyerFaq" aria-labelledby="faq-title">
  <h2 id="faq-title">{lang==="en"?"Frequently asked questions":lang==="sv"?"Vanliga frågor":lang==="nl"?"Veelgestelde vragen":tr("FAQ")}</h2>
  <div>{questions[lang].map(([question,answer],i)=><details key={i}>
   <summary>{question}</summary><p>{answer}</p>
  </details>)}</div>
 </section>;
}
