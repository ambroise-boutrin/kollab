import { Suspense, useEffect, useId, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { inject } from "@vercel/analytics";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/components/Logo.tsx
/** Le K de Kollab : une pilule verticale et deux pilules en diagonale. */
function LogoMark({ size = 30, animated = false }) {
	const id = useId().replace(/:/g, "");
	return /* @__PURE__ */ jsxs("svg", {
		width: size,
		height: size,
		viewBox: "0 0 40 40",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ jsxs("defs", { children: [
				/* @__PURE__ */ jsxs("linearGradient", {
					id: `${id}a`,
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ jsx("stop", {
						offset: "0",
						stopColor: "#5B4FE9"
					}), /* @__PURE__ */ jsx("stop", {
						offset: "1",
						stopColor: "#4338CA"
					})]
				}),
				/* @__PURE__ */ jsxs("linearGradient", {
					id: `${id}b`,
					x1: "0",
					y1: "0",
					x2: "1",
					y2: "1",
					children: [/* @__PURE__ */ jsx("stop", {
						offset: "0",
						stopColor: "#C4A6FB"
					}), /* @__PURE__ */ jsx("stop", {
						offset: "1",
						stopColor: "#6D5BF0"
					})]
				}),
				/* @__PURE__ */ jsxs("linearGradient", {
					id: `${id}c`,
					x1: "0",
					y1: "0",
					x2: "1",
					y2: "1",
					children: [/* @__PURE__ */ jsx("stop", {
						offset: "0",
						stopColor: "#7C5CF5"
					}), /* @__PURE__ */ jsx("stop", {
						offset: "1",
						stopColor: "#A274F7"
					})]
				})
			] }),
			/* @__PURE__ */ jsx("g", {
				className: animated ? "pA" : void 0,
				children: /* @__PURE__ */ jsx("rect", {
					x: "4",
					y: "4",
					width: "13",
					height: "32",
					rx: "6.5",
					fill: `url(#${id}a)`
				})
			}),
			/* @__PURE__ */ jsx("g", {
				className: animated ? "pC" : void 0,
				children: /* @__PURE__ */ jsx("rect", {
					x: "15",
					y: "17",
					width: "20",
					height: "13",
					rx: "6.5",
					transform: "rotate(45 25 23.5)",
					fill: `url(#${id}c)`
				})
			}),
			/* @__PURE__ */ jsx("g", {
				className: animated ? "pB" : void 0,
				children: /* @__PURE__ */ jsx("rect", {
					x: "9",
					y: "11",
					width: "28",
					height: "13",
					rx: "6.5",
					transform: "rotate(-45 23 17.5)",
					fill: `url(#${id}b)`
				})
			})
		]
	});
}
// src/lib/legal.ts
var LEGAL_UPDATED = "24 novembre 2026";
var LEGAL_UPDATED_EN = "24 November 2026";
// src/site/legal.tsx
/**
* Pages juridiques du site, en français et en anglais. La version française fait foi.
* Éditeur : la micro-entreprise d'Ambroise Boutrin (mêmes informations que ambroise-boutrin.fr).
*/
var EMAIL = "contact@ambroise-boutrin.fr";
var Mail = () => /* @__PURE__ */ jsx("a", {
	href: `mailto:${EMAIL}`,
	children: EMAIL
});
var ADDRESS = "1 rue Saint-Martin du Mail, 45000 Orléans, France";
/** Information encore à compléter par l'éditeur. */
function Fill({ children }) {
	return /* @__PURE__ */ jsxs("mark", {
		className: "s-fill",
		children: [
			"[",
			children,
			"]"
		]
	});
}
var LEGAL_DOCS = {
	fr: [
		{
			key: "mentions",
			path: "/mentions-legales",
			title: "Mentions légales",
			short: "Mentions légales",
			sections: [
				{
					h: "Éditeur",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsx("li", { children: "Kollab est édité par Ambroise Boutrin, entrepreneur individuel (micro-entreprise)." }),
						/* @__PURE__ */ jsx("li", { children: "SIRET : 101 033 504 00016" }),
						/* @__PURE__ */ jsx("li", { children: "TVA non applicable, art. 293 B du CGI" }),
						/* @__PURE__ */ jsxs("li", { children: ["Adresse : ", ADDRESS] }),
						/* @__PURE__ */ jsxs("li", { children: ["Email : ", /* @__PURE__ */ jsx(Mail, {})] }),
						/* @__PURE__ */ jsx("li", { children: "Téléphone : 07 59 87 83 34" }),
						/* @__PURE__ */ jsx("li", { children: "Directeur de la publication : Ambroise Boutrin" })
					] })
				},
				{
					h: "Hébergement",
					body: /* @__PURE__ */ jsxs("ul", { children: [/* @__PURE__ */ jsx("li", { children: "Site et application web : Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, États-Unis, vercel.com." }), /* @__PURE__ */ jsx("li", { children: "Base de données, comptes et fichiers : Supabase Inc., supabase.com, serveurs à Paris (UE)." })] })
				},
				{
					h: "Propriété intellectuelle",
					body: /* @__PURE__ */ jsx("p", { children: "Le nom Kollab, le logo, les textes, les visuels et le code source appartiennent à l'éditeur. Toute reproduction sans autorisation écrite est interdite. Les contenus créés par les utilisateurs restent leur propriété." })
				},
				{
					h: "Contact",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Question ou signalement de contenu illicite : ",
						/* @__PURE__ */ jsx(Mail, {}),
						"."
					] })
				}
			]
		},
		{
			key: "cgu",
			path: "/cgu",
			title: "Conditions générales d'utilisation",
			short: "CGU",
			sections: [
				{
					h: "1. Objet",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Les présentes conditions générales d'utilisation (CGU) encadrent l'utilisation de Kollab, service de gestion de projet collaboratif sur le web, le téléphone et l'ordinateur, édité par Ambroise Boutrin (« l'éditeur », voir les",
						" ",
						/* @__PURE__ */ jsx("a", {
							href: "/mentions-legales",
							children: "mentions légales"
						}),
						")."
					] })
				},
				{
					h: "2. Acceptation",
					body: /* @__PURE__ */ jsx("p", { children: "Créer un compte suppose d'accepter les CGU, en cochant la case prévue. La version acceptée et sa date sont conservées. Si tu ne les acceptes pas, tu ne peux pas utiliser le service." })
				},
				{
					h: "3. Compte",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("p", { children: "Tu peux créer un compte avec une adresse email ou via GitHub, Google ou Discord. Tu dois avoir au moins 15 ans, ou l'accord d'un titulaire de l'autorité parentale. Tu es responsable de tes identifiants et des actions faites depuis ton compte." }), /* @__PURE__ */ jsxs("p", { children: [
						"Tu peux supprimer ton compte à tout moment depuis les Réglages ou en écrivant à ",
						/* @__PURE__ */ jsx(Mail, {}),
						"."
					] })] })
				},
				{
					h: "4. Le service",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Kollab permet de gérer des tâches et des sprints, de discuter en groupe, de partager des liens et des documents, et de relier des outils tiers (GitHub, Discord). Certaines fonctions sont en cours de développement. Le service est gratuit pendant la bêta ; les offres payantes sont régies par les ",
						/* @__PURE__ */ jsx("a", {
							href: "/cgv",
							children: "conditions générales de vente"
						}),
						". Le service peut évoluer ou être interrompu pour maintenance. En cas d'arrêt définitif, l'éditeur prévient au moins 30 jours avant pour que chacun récupère ses données."
					] })
				},
				{
					h: "5. Groupes et rôles",
					body: /* @__PURE__ */ jsx("p", { children: "Un groupe est créé par un administrateur, qui invite les membres et leur donne un rôle (administrateur, membre, invité en lecture seule). Les contenus d'un groupe sont visibles par tous ses membres. L'administrateur est responsable des personnes qu'il invite." })
				},
				{
					h: "6. Règles de conduite",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("p", { children: "En utilisant Kollab, tu t'engages à ne pas :" }),
						/* @__PURE__ */ jsxs("ul", { children: [
							/* @__PURE__ */ jsx("li", { children: "publier de contenu illicite, haineux, harcelant, diffamatoire ou portant atteinte aux droits d'autrui ;" }),
							/* @__PURE__ */ jsx("li", { children: "partager des données personnelles de tiers sans droit de le faire ;" }),
							/* @__PURE__ */ jsx("li", { children: "tenter d'accéder aux données d'autres groupes, perturber ou détourner le service (spam, logiciel malveillant) ;" }),
							/* @__PURE__ */ jsx("li", { children: "utiliser le service pour une activité illégale." })
						] }),
						/* @__PURE__ */ jsx("p", { children: "L'éditeur peut retirer un contenu signalé comme illicite et suspendre ou supprimer un compte qui ne respecte pas ces règles, après avertissement sauf manquement grave." })
					] })
				},
				{
					h: "7. Contenus des utilisateurs",
					body: /* @__PURE__ */ jsx("p", { children: "Tu restes propriétaire de ce que tu publies. Tu autorises l'éditeur à l'héberger, le copier et l'afficher aux membres de ton groupe, uniquement pour faire fonctionner le service." })
				},
				{
					h: "8. Services tiers",
					body: /* @__PURE__ */ jsx("p", { children: "Quand tu relies GitHub, Google ou Discord, leurs propres conditions s'appliquent. Kollab n'accède qu'aux informations nécessaires aux fonctions que tu actives, et tu peux retirer ces liaisons à tout moment." })
				},
				{
					h: "9. Responsabilité",
					body: /* @__PURE__ */ jsx("p", { children: "L'éditeur fait ses meilleurs efforts pour la disponibilité et la sécurité du service, sans pouvoir les garantir. Garde une copie de tes données importantes. Dans les limites de la loi, l'éditeur n'est pas responsable des dommages indirects ni des contenus publiés par les utilisateurs." })
				},
				{
					h: "10. Données personnelles",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Voir la ",
						/* @__PURE__ */ jsx("a", {
							href: "/confidentialite",
							children: "politique de confidentialité"
						}),
						" et la ",
						/* @__PURE__ */ jsx("a", {
							href: "/cookies",
							children: "politique cookies"
						}),
						"."
					] })
				},
				{
					h: "11. Modification des CGU",
					body: /* @__PURE__ */ jsx("p", { children: "Les CGU peuvent évoluer. En cas de changement important, tu es prévenu dans l'application et la nouvelle version t'est soumise." })
				},
				{
					h: "12. Droit applicable",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Droit français. En cas de litige, écris d'abord à ",
						/* @__PURE__ */ jsx(Mail, {}),
						" pour une solution amiable. À défaut, les tribunaux français sont compétents, sous réserve des règles protégeant les consommateurs."
					] })
				}
			]
		},
		{
			key: "cgv",
			path: "/cgv",
			title: "Conditions générales de vente",
			short: "CGV",
			sections: [
				{
					h: "1. Objet",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Les présentes conditions générales de vente (CGV) s'appliquent aux abonnements payants à Kollab, vendus par Ambroise Boutrin, entrepreneur individuel, SIRET 101 033 504 00016, ",
						ADDRESS,
						". Elles complètent les",
						" ",
						/* @__PURE__ */ jsx("a", {
							href: "/cgu",
							children: "CGU"
						}),
						". Pendant la bêta, Kollab est gratuit : les CGV s'appliquent dès qu'une offre payante est souscrite."
					] })
				},
				{
					h: "2. Offres et prix",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Les offres et leurs prix sont indiqués sur la page ",
						/* @__PURE__ */ jsx("a", {
							href: "/tarifs",
							children: "Tarifs"
						}),
						", en euros. TVA non applicable, art. 293 B du CGI : le prix affiché est le prix payé. Le prix applicable est celui affiché au moment de la souscription."
					] })
				},
				{
					h: "3. Souscription et paiement",
					body: /* @__PURE__ */ jsx("p", { children: "L'abonnement se souscrit dans l'application, par un administrateur du groupe. Le paiement se fait d'avance, par carte bancaire, via un prestataire de paiement sécurisé : Kollab ne voit ni ne conserve tes numéros de carte. Une facture est envoyée par email à chaque paiement." })
				},
				{
					h: "4. Durée et renouvellement",
					body: /* @__PURE__ */ jsx("p", { children: "L'abonnement est mensuel ou annuel selon l'offre choisie. Il se renouvelle automatiquement pour la même durée. Pour un abonnement annuel, tu es prévenu par email au moins un mois avant le renouvellement." })
				},
				{
					h: "5. Résiliation",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Tu peux résilier à tout moment, en quelques clics depuis les Réglages ou en écrivant à ",
						/* @__PURE__ */ jsx(Mail, {}),
						". La résiliation prend effet à la fin de la période payée ; le groupe repasse alors sur l'offre gratuite. En cas d'impayé, l'accès aux fonctions payantes est suspendu après un rappel resté sans réponse 15 jours."
					] })
				},
				{
					h: "6. Droit de rétractation",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Si tu es un consommateur, tu as 14 jours après la souscription pour changer d'avis, sans justification. Écris à",
						" ",
						/* @__PURE__ */ jsx(Mail, {}),
						" : tu es remboursé intégralement sous 14 jours, avec le même moyen de paiement."
					] })
				},
				{
					h: "7. Données",
					body: /* @__PURE__ */ jsx("p", { children: "Tes données restent à toi. Après une résiliation, elles restent accessibles avec l'offre gratuite, et tu peux les exporter ou supprimer ton compte à tout moment." })
				},
				{
					h: "8. Garanties et responsabilité",
					body: /* @__PURE__ */ jsx("p", { children: "Les consommateurs bénéficient de la garantie légale de conformité des services numériques (articles L224-25-12 et suivants du Code de la consommation). Pour un client professionnel, la responsabilité de l'éditeur est limitée aux sommes payées sur les 12 derniers mois." })
				},
				{
					h: "9. Médiation et litiges",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"En cas de litige, écris d'abord à ",
						/* @__PURE__ */ jsx(Mail, {}),
						". Si aucune solution n'est trouvée, un consommateur peut saisir gratuitement le médiateur de la consommation : ",
						/* @__PURE__ */ jsx(Fill, { children: "nom et site du médiateur" }),
						". Droit français ; à défaut d'accord, les tribunaux français sont compétents."
					] })
				}
			]
		},
		{
			key: "confidentialite",
			path: "/confidentialite",
			title: "Politique de confidentialité",
			short: "Confidentialité",
			sections: [
				{
					h: "Responsable du traitement",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Ambroise Boutrin, éditeur de Kollab (voir les ",
						/* @__PURE__ */ jsx("a", {
							href: "/mentions-legales",
							children: "mentions légales"
						}),
						"), joignable à",
						" ",
						/* @__PURE__ */ jsx(Mail, {}),
						"."
					] })
				},
				{
					h: "Données collectées",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Compte" }), " : adresse email, nom affiché, photo de profil, identifiants des comptes reliés (GitHub, Google, Discord)."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Contenus" }), " : groupes, tâches, messages, liens, documents et fichiers que tu ajoutes."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Données techniques" }), " : journaux de connexion et d'erreurs (adresse IP, date, navigateur), pour la sécurité."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "GitHub" }), " : si tu relies ton compte, les informations de dépôts et de PR nécessaires aux fonctions utilisées."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Abonnement" }), " : si tu paies, les factures et l'état du paiement (les numéros de carte restent chez le prestataire de paiement)."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Nouveautés par email" }), " : si tu t'inscris depuis le site, ton adresse et la page d'inscription."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Statistiques du site" }), " : pages vues, pays, appareil et site d'origine, anonymes et sans cookie (Vercel Web Analytics)."] })
					] })
				},
				{
					h: "Pourquoi et sur quelle base",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsx("li", { children: "Fournir le service et gérer l'abonnement : exécution du contrat (CGU et CGV)." }),
						/* @__PURE__ */ jsx("li", { children: "Sécuriser le service et prévenir les abus : intérêt légitime." }),
						/* @__PURE__ */ jsx("li", { children: "Envoyer les emails de connexion et les notifications que tu actives : exécution du contrat." }),
						/* @__PURE__ */ jsx("li", { children: "Envoyer les nouveautés aux inscrits : consentement, retirable à tout moment." }),
						/* @__PURE__ */ jsx("li", { children: "Mesurer l'audience du site de façon anonyme : intérêt légitime." }),
						/* @__PURE__ */ jsx("li", { children: "Conserver les factures et répondre aux réquisitions : obligation légale." })
					] })
				},
				{
					h: "Durée de conservation",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsx("li", { children: "Compte et contenus : tant que le compte existe, puis suppression sous 30 jours." }),
						/* @__PURE__ */ jsx("li", { children: "Compte inactif depuis 3 ans : prévenu par email, puis supprimé." }),
						/* @__PURE__ */ jsx("li", { children: "Journaux techniques : 12 mois au plus." }),
						/* @__PURE__ */ jsx("li", { children: "Factures : 10 ans (obligation comptable)." }),
						/* @__PURE__ */ jsx("li", { children: "Adresse inscrite aux nouveautés : jusqu'à la désinscription, ou 3 ans sans ouverture." }),
						/* @__PURE__ */ jsx("li", { children: "Les messages publiés dans un groupe peuvent y rester, anonymisés, après ton départ." })
					] })
				},
				{
					h: "Destinataires et sous-traitants",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("p", { children: "Les données ne sont ni vendues ni utilisées pour de la publicité. Elles sont visibles par les membres de ton groupe et traitées par :" }),
						/* @__PURE__ */ jsxs("ul", { children: [
							/* @__PURE__ */ jsx("li", { children: "Supabase : base de données, comptes et fichiers, hébergés dans l'UE (Paris)." }),
							/* @__PURE__ */ jsx("li", { children: "Vercel : hébergement du site et de l'application, statistiques anonymes du site." }),
							/* @__PURE__ */ jsx("li", { children: "Resend : envoi des emails (activation, invitations, résumés)." }),
							/* @__PURE__ */ jsx("li", { children: "GitHub, Google et Discord : connexion et intégrations, seulement si tu les relies." }),
							/* @__PURE__ */ jsx("li", { children: "LiveKit : appels vocaux et vidéo." }),
							/* @__PURE__ */ jsx("li", { children: "Le prestataire de paiement, seulement si tu souscris une offre payante." })
						] }),
						/* @__PURE__ */ jsx("p", { children: "Certains sont situés aux États-Unis. Les transferts sont encadrés par le Data Privacy Framework UE–États-Unis ou par les clauses contractuelles types de la Commission européenne." })
					] })
				},
				{
					h: "Tes droits",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("p", { children: [
						"Tu peux accéder à tes données, les rectifier, les effacer, en limiter l'usage, t'y opposer, les récupérer, et définir leur sort après ton décès. Écris à ",
						/* @__PURE__ */ jsx(Mail, {}),
						" : réponse sous un mois."
					] }), /* @__PURE__ */ jsx("p", { children: "Tu peux aussi saisir la CNIL (cnil.fr, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07)." })] })
				},
				{
					h: "Sécurité",
					body: /* @__PURE__ */ jsx("p", { children: "Les échanges sont chiffrés (HTTPS). L'accès aux données est limité par groupe grâce à des règles de sécurité dans la base. Les mots de passe ne sont jamais stockés en clair." })
				}
			]
		},
		{
			key: "cookies",
			path: "/cookies",
			title: "Cookies et stockage local",
			short: "Cookies",
			sections: [
				{
					h: "Ce que Kollab utilise",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("p", { children: "Aucun cookie publicitaire, aucun traceur tiers. Les polices sont hébergées par Kollab. Le site compte ses visites avec Vercel Web Analytics, qui ne dépose aucun cookie et ne te suit pas d'un site à l'autre." }),
						/* @__PURE__ */ jsx("p", { children: "Le site et l'application utilisent seulement le stockage local du navigateur, pour :" }),
						/* @__PURE__ */ jsxs("ul", { children: [
							/* @__PURE__ */ jsx("li", { children: "garder ta session ouverte ;" }),
							/* @__PURE__ */ jsx("li", { children: "retenir tes préférences (thème, couleur) ;" }),
							/* @__PURE__ */ jsx("li", { children: "fonctionner hors ligne (fichiers en cache)." })
						] })
					] })
				},
				{
					h: "Pourquoi aucun bandeau",
					body: /* @__PURE__ */ jsx("p", { children: "Ces éléments sont strictement nécessaires au service demandé, donc dispensés de consentement (article 82 de la loi Informatique et Libertés). La mesure d'audience ne lit ni n'écrit rien sur ton appareil et ne tourne pas dans l'application. Si un service tiers non essentiel est ajouté un jour, un bandeau te demandera ton accord avant." })
				},
				{
					h: "Les supprimer",
					body: /* @__PURE__ */ jsx("p", { children: "Efface-les à tout moment depuis les réglages de ton navigateur (données de site). Tu seras déconnecté et tes préférences reviendront par défaut." })
				}
			]
		}
	],
	en: [
		{
			key: "mentions",
			path: "/en/legal-notice",
			title: "Legal notice",
			short: "Legal notice",
			sections: [
				{
					h: "Publisher",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsx("li", { children: "Kollab is published by Ambroise Boutrin, sole trader (French micro-entreprise)." }),
						/* @__PURE__ */ jsx("li", { children: "SIRET: 101 033 504 00016" }),
						/* @__PURE__ */ jsx("li", { children: "VAT not applicable, art. 293 B of the French Tax Code" }),
						/* @__PURE__ */ jsxs("li", { children: ["Address: ", ADDRESS] }),
						/* @__PURE__ */ jsxs("li", { children: ["Email: ", /* @__PURE__ */ jsx(Mail, {})] }),
						/* @__PURE__ */ jsx("li", { children: "Phone: +33 7 59 87 83 34" }),
						/* @__PURE__ */ jsx("li", { children: "Publication director: Ambroise Boutrin" })
					] })
				},
				{
					h: "Hosting",
					body: /* @__PURE__ */ jsxs("ul", { children: [/* @__PURE__ */ jsx("li", { children: "Website and web app: Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA, vercel.com." }), /* @__PURE__ */ jsx("li", { children: "Database, accounts and files: Supabase Inc., supabase.com, servers in Paris (EU)." })] })
				},
				{
					h: "Intellectual property",
					body: /* @__PURE__ */ jsx("p", { children: "The Kollab name, logo, texts, visuals and source code belong to the publisher. Any reproduction without written permission is prohibited. Content created by users remains theirs." })
				},
				{
					h: "Contact",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Questions or reports of illegal content: ",
						/* @__PURE__ */ jsx(Mail, {}),
						"."
					] })
				}
			]
		},
		{
			key: "cgu",
			path: "/en/terms",
			title: "Terms of use",
			short: "Terms",
			sections: [
				{
					h: "1. Purpose",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"These terms govern the use of Kollab, a collaborative project management service on web, phone and desktop, published by Ambroise Boutrin (“the publisher”, see the ",
						/* @__PURE__ */ jsx("a", {
							href: "/en/legal-notice",
							children: "legal notice"
						}),
						")."
					] })
				},
				{
					h: "2. Acceptance",
					body: /* @__PURE__ */ jsx("p", { children: "Creating an account requires accepting these terms by ticking the box. The accepted version and its date are stored. If you do not accept them, you cannot use the service." })
				},
				{
					h: "3. Account",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("p", { children: "You can sign up with an email address or with GitHub, Google or Discord. You must be at least 15, or have a parent's consent. You are responsible for your credentials and for actions taken from your account." }), /* @__PURE__ */ jsxs("p", { children: [
						"You can delete your account at any time in Settings or by writing to ",
						/* @__PURE__ */ jsx(Mail, {}),
						"."
					] })] })
				},
				{
					h: "4. The service",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Kollab lets you manage tasks and sprints, chat as a team, share links and documents, and connect third-party tools (GitHub, Discord). Some features are still in development. The service is free during the beta; paid plans are governed by the ",
						/* @__PURE__ */ jsx("a", {
							href: "/en/sales-terms",
							children: "terms of sale"
						}),
						". The service may change or pause for maintenance. If it shuts down for good, the publisher gives at least 30 days' notice so everyone can retrieve their data."
					] })
				},
				{
					h: "5. Groups and roles",
					body: /* @__PURE__ */ jsx("p", { children: "A group is created by an admin, who invites members and gives them a role (admin, member, read-only guest). Group content is visible to all its members. The admin is responsible for the people they invite." })
				},
				{
					h: "6. Code of conduct",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("p", { children: "When using Kollab, you agree not to:" }),
						/* @__PURE__ */ jsxs("ul", { children: [
							/* @__PURE__ */ jsx("li", { children: "post illegal, hateful, harassing or defamatory content, or content that infringes others' rights;" }),
							/* @__PURE__ */ jsx("li", { children: "share third parties' personal data without the right to do so;" }),
							/* @__PURE__ */ jsx("li", { children: "try to access other groups' data, disrupt or misuse the service (spam, malware);" }),
							/* @__PURE__ */ jsx("li", { children: "use the service for illegal activity." })
						] }),
						/* @__PURE__ */ jsx("p", { children: "The publisher may remove content reported as illegal and suspend or delete an account that breaks these rules, after a warning except in serious cases." })
					] })
				},
				{
					h: "7. User content",
					body: /* @__PURE__ */ jsx("p", { children: "You keep ownership of what you post. You allow the publisher to host, copy and display it to your group members, only to run the service." })
				},
				{
					h: "8. Third-party services",
					body: /* @__PURE__ */ jsx("p", { children: "When you connect GitHub, Google or Discord, their own terms apply. Kollab only accesses what the features you turn on need, and you can remove these connections at any time." })
				},
				{
					h: "9. Liability",
					body: /* @__PURE__ */ jsx("p", { children: "The publisher does their best to keep the service available and secure, without guaranteeing it. Keep a copy of important data. To the extent permitted by law, the publisher is not liable for indirect damage or for content posted by users." })
				},
				{
					h: "10. Personal data",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"See the ",
						/* @__PURE__ */ jsx("a", {
							href: "/en/privacy",
							children: "privacy policy"
						}),
						" and the ",
						/* @__PURE__ */ jsx("a", {
							href: "/en/cookies",
							children: "cookie policy"
						}),
						"."
					] })
				},
				{
					h: "11. Changes",
					body: /* @__PURE__ */ jsx("p", { children: "These terms may change. For any major change, you are notified in the app and asked to accept the new version." })
				},
				{
					h: "12. Governing law",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"French law applies. In case of dispute, first write to ",
						/* @__PURE__ */ jsx(Mail, {}),
						" to find an amicable solution. Failing that, French courts have jurisdiction, subject to consumer protection rules."
					] })
				}
			]
		},
		{
			key: "cgv",
			path: "/en/sales-terms",
			title: "Terms of sale",
			short: "Terms of sale",
			sections: [
				{
					h: "1. Purpose",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"These terms of sale apply to paid Kollab subscriptions, sold by Ambroise Boutrin, sole trader, SIRET 101 033 504 00016, ",
						ADDRESS,
						". They complement the ",
						/* @__PURE__ */ jsx("a", {
							href: "/en/terms",
							children: "terms of use"
						}),
						". Kollab is free during the beta: these terms apply as soon as a paid plan is purchased."
					] })
				},
				{
					h: "2. Plans and prices",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Plans and prices are shown on the ",
						/* @__PURE__ */ jsx("a", {
							href: "/en/pricing",
							children: "Pricing"
						}),
						" page, in euros. VAT not applicable, art. 293 B of the French Tax Code: the price shown is the price you pay. The price that applies is the one shown when you subscribe."
					] })
				},
				{
					h: "3. Subscription and payment",
					body: /* @__PURE__ */ jsx("p", { children: "A group admin subscribes in the app. Payment is made in advance by card, through a secure payment provider: Kollab never sees or stores your card number. An invoice is emailed for every payment." })
				},
				{
					h: "4. Term and renewal",
					body: /* @__PURE__ */ jsx("p", { children: "Subscriptions are monthly or yearly depending on the plan. They renew automatically for the same term. For yearly plans, you get an email at least one month before renewal." })
				},
				{
					h: "5. Cancellation",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Cancel at any time, in a few clicks in Settings or by writing to ",
						/* @__PURE__ */ jsx(Mail, {}),
						". Cancellation takes effect at the end of the paid period; the group then moves back to the free plan. If a payment fails, paid features are suspended after a reminder left unanswered for 15 days."
					] })
				},
				{
					h: "6. Right of withdrawal",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"If you are a consumer, you have 14 days after subscribing to change your mind, without giving a reason. Write to",
						" ",
						/* @__PURE__ */ jsx(Mail, {}),
						": you get a full refund within 14 days, by the same payment method."
					] })
				},
				{
					h: "7. Data",
					body: /* @__PURE__ */ jsx("p", { children: "Your data stays yours. After cancelling, it remains available on the free plan, and you can export it or delete your account at any time." })
				},
				{
					h: "8. Warranty and liability",
					body: /* @__PURE__ */ jsx("p", { children: "Consumers benefit from the legal guarantee of conformity for digital services (articles L224-25-12 and following of the French Consumer Code). For business customers, the publisher's liability is limited to the amounts paid over the last 12 months." })
				},
				{
					h: "9. Mediation and disputes",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"In case of dispute, first write to ",
						/* @__PURE__ */ jsx(Mail, {}),
						". If no solution is found, a consumer can refer the matter free of charge to the consumer mediator: ",
						/* @__PURE__ */ jsx(Fill, { children: "mediator name and website" }),
						". French law applies; failing agreement, French courts have jurisdiction."
					] })
				}
			]
		},
		{
			key: "confidentialite",
			path: "/en/privacy",
			title: "Privacy policy",
			short: "Privacy",
			sections: [
				{
					h: "Data controller",
					body: /* @__PURE__ */ jsxs("p", { children: [
						"Ambroise Boutrin, publisher of Kollab (see the ",
						/* @__PURE__ */ jsx("a", {
							href: "/en/legal-notice",
							children: "legal notice"
						}),
						"), reachable at ",
						/* @__PURE__ */ jsx(Mail, {}),
						"."
					] })
				},
				{
					h: "Data collected",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Account" }), ": email address, display name, profile picture, IDs of connected accounts (GitHub, Google, Discord)."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Content" }), ": groups, tasks, messages, links, documents and files you add."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Technical data" }), ": sign-in and error logs (IP address, date, browser), for security."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "GitHub" }), ": if you connect it, the repository and PR information the features you use need."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Subscription" }), ": if you pay, invoices and payment status (card numbers stay with the payment provider)."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Email updates" }), ": if you sign up on the website, your address and the sign-up page."] }),
						/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", { children: "Website analytics" }), ": page views, country, device and referrer, anonymous and cookie-free (Vercel Web Analytics)."] })
					] })
				},
				{
					h: "Why, and on what basis",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsx("li", { children: "Providing the service and managing subscriptions: performance of the contract (terms of use and of sale)." }),
						/* @__PURE__ */ jsx("li", { children: "Securing the service and preventing abuse: legitimate interest." }),
						/* @__PURE__ */ jsx("li", { children: "Sending sign-in emails and the notifications you turn on: performance of the contract." }),
						/* @__PURE__ */ jsx("li", { children: "Sending updates to subscribers: consent, which you can withdraw at any time." }),
						/* @__PURE__ */ jsx("li", { children: "Measuring website traffic anonymously: legitimate interest." }),
						/* @__PURE__ */ jsx("li", { children: "Keeping invoices and answering legal requests: legal obligation." })
					] })
				},
				{
					h: "Retention",
					body: /* @__PURE__ */ jsxs("ul", { children: [
						/* @__PURE__ */ jsx("li", { children: "Account and content: as long as the account exists, then deleted within 30 days." }),
						/* @__PURE__ */ jsx("li", { children: "Account inactive for 3 years: you get an email, then it is deleted." }),
						/* @__PURE__ */ jsx("li", { children: "Technical logs: 12 months at most." }),
						/* @__PURE__ */ jsx("li", { children: "Invoices: 10 years (accounting obligation)." }),
						/* @__PURE__ */ jsx("li", { children: "Email updates address: until you unsubscribe, or 3 years without opening an email." }),
						/* @__PURE__ */ jsx("li", { children: "Messages posted in a group may remain there, anonymised, after you leave." })
					] })
				},
				{
					h: "Recipients and processors",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("p", { children: "Data is never sold or used for advertising. It is visible to your group members and processed by:" }),
						/* @__PURE__ */ jsxs("ul", { children: [
							/* @__PURE__ */ jsx("li", { children: "Supabase: database, accounts and files, hosted in the EU (Paris)." }),
							/* @__PURE__ */ jsx("li", { children: "Vercel: website and app hosting, anonymous website analytics." }),
							/* @__PURE__ */ jsx("li", { children: "Resend: sending emails (activation, invitations, summaries)." }),
							/* @__PURE__ */ jsx("li", { children: "GitHub, Google and Discord: sign-in and integrations, only if you connect them." }),
							/* @__PURE__ */ jsx("li", { children: "LiveKit: voice and video calls." }),
							/* @__PURE__ */ jsx("li", { children: "The payment provider, only if you buy a paid plan." })
						] }),
						/* @__PURE__ */ jsx("p", { children: "Some are based in the USA. Transfers are covered by the EU–US Data Privacy Framework or by the European Commission's standard contractual clauses." })
					] })
				},
				{
					h: "Your rights",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("p", { children: [
						"You can access, correct, delete, restrict, object to and port your data, and decide what happens to it after your death. Write to ",
						/* @__PURE__ */ jsx(Mail, {}),
						": answer within one month."
					] }), /* @__PURE__ */ jsx("p", { children: "You can also complain to the CNIL, the French data protection authority (cnil.fr)." })] })
				},
				{
					h: "Security",
					body: /* @__PURE__ */ jsx("p", { children: "Traffic is encrypted (HTTPS). Data access is restricted per group by security rules in the database. Passwords are never stored in plain text." })
				}
			]
		},
		{
			key: "cookies",
			path: "/en/cookies",
			title: "Cookies and local storage",
			short: "Cookies",
			sections: [
				{
					h: "What Kollab uses",
					body: /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("p", { children: "No advertising cookies, no third-party trackers. Fonts are self-hosted. The website counts visits with Vercel Web Analytics, which sets no cookie and does not follow you across sites." }),
						/* @__PURE__ */ jsx("p", { children: "The website and the app only use your browser's local storage to:" }),
						/* @__PURE__ */ jsxs("ul", { children: [
							/* @__PURE__ */ jsx("li", { children: "keep you signed in;" }),
							/* @__PURE__ */ jsx("li", { children: "remember your preferences (theme, colour);" }),
							/* @__PURE__ */ jsx("li", { children: "work offline (cached files)." })
						] })
					] })
				},
				{
					h: "Why there is no banner",
					body: /* @__PURE__ */ jsx("p", { children: "These are strictly necessary for the service you ask for, so no consent is needed (article 82 of the French Data Protection Act). Analytics read and write nothing on your device and do not run in the app. If a non-essential third-party service is ever added, a banner will ask for your consent first." })
				},
				{
					h: "Deleting them",
					body: /* @__PURE__ */ jsx("p", { children: "Clear them at any time in your browser settings (site data). You will be signed out and your preferences reset." })
				}
			]
		}
	]
};
/** Retrouve une page juridique et sa langue à partir de l'adresse. */
function findLegal(pathname) {
	const p = pathname.replace(/\/+$/, "") || "/";
	for (const lang of ["fr", "en"]) {
		const doc = LEGAL_DOCS[lang].find((d) => d.path === p);
		if (doc) return {
			doc,
			lang
		};
	}
}
/** Même page juridique dans l'autre langue. */
function legalAlternate(doc, lang) {
	return LEGAL_DOCS[lang].find((d) => d.key === doc.key)?.path ?? LEGAL_DOCS[lang][0].path;
}
function LegalPage({ doc, lang }) {
	const en = lang === "en";
	const version = doc.key === "cgu" ? "1.1" : doc.key === "cgv" ? "1.0" : null;
	return /* @__PURE__ */ jsxs("article", {
		className: "s-wrap s-legal",
		children: [
			/* @__PURE__ */ jsx("nav", {
				className: "s-legal-tabs",
				"aria-label": en ? "Legal pages" : "Pages juridiques",
				children: LEGAL_DOCS[lang].map((d) => /* @__PURE__ */ jsx("a", {
					href: d.path,
					"aria-current": d.path === doc.path ? "page" : void 0,
					children: d.short
				}, d.path))
			}),
			/* @__PURE__ */ jsx("h1", { children: doc.title }),
			/* @__PURE__ */ jsxs("p", {
				className: "s-legal-meta",
				children: [
					en ? "Last updated: " : "Dernière mise à jour : ",
					en ? LEGAL_UPDATED_EN : LEGAL_UPDATED,
					version && ` · version ${version}`,
					en && " · Translation: the French version prevails."
				]
			}),
			doc.sections.map((s) => /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", { children: s.h }), s.body] }, s.h))
		]
	});
}
// src/changelog.json
var changelog_default = /*#__PURE__*/ JSON.parse("[{\"version\":\"0.6.26\",\"date\":\"2026-12-01\",\"title\":\"Les offres bien en vue\",\"items\":[\"Site : les tarifs sur l'accueil, « Tarifs dès 0 € » dans le menu et un bandeau pour l'offre Fondateur\",\"Page Tarifs : prix au mois ou à l'an, et les 3 étapes jusqu'au paiement\",\"L'offre cliquée sur le site te suit : après l'inscription et le groupe créé, la fenêtre de paiement s'ouvre déjà réglée\"]},{\"version\":\"0.6.25\",\"date\":\"2026-12-01\",\"title\":\"Les offres à portée de clic\",\"items\":[\"« Offre et paiement » dans ton menu en bas à gauche et dans la recherche Cmd+K\",\"Paiement par Stripe : 30 jours d'essai sur Équipe, puis renouvellement automatique\",\"Un rappel discret quand une limite de l'offre Gratuit gêne, et 3 jours avant la fin de l'essai. Un membre peut prévenir son admin\"]},{\"version\":\"0.6.24\",\"date\":\"2026-12-01\",\"title\":\"Ranger sans attendre\",\"items\":[\"Un document rangé dans un dossier y va tout de suite, sans délai\",\"Si l'envoi échoue, il revient à sa place et tu es prévenu\"]},{\"version\":\"0.6.23\",\"date\":\"2026-12-01\",\"title\":\"Mise à jour plus claire\",\"items\":[\"Si la mise à jour de l'appli bureau échoue, tu vois la vraie raison\",\"Un lien pour télécharger l'installeur directement\"]},{\"version\":\"0.6.22\",\"date\":\"2026-12-01\",\"title\":\"Des dossiers pour les documents\",\"items\":[\"Range tes documents et fichiers dans des dossiers colorés, avec des sous-dossiers\",\"Sur ordinateur, glisse un document sur un dossier pour le ranger\",\"« Déplacer vers… » partout, aussi sur téléphone. Supprimer un dossier ne supprime rien dedans\"]},{\"version\":\"0.6.21\",\"date\":\"2026-12-01\",\"title\":\"Viens avec ton projet\",\"items\":[\"Importer depuis Trello, Notion ou Jira : dépose le fichier d'export, ton tableau Kollab se remplit sous tes yeux\",\"Colonnes, personnes, échéances, points et commentaires repris ; les pages Notion deviennent des documents\",\"Tu choisis où va chaque colonne avant d'importer. Le fichier ne quitte pas ton appareil\"]},{\"version\":\"0.6.20\",\"date\":\"2026-12-01\",\"title\":\"Tout retrouver, agir tout de suite\",\"items\":[\"La recherche Ctrl+K trouve aussi les messages du chat et le texte entier des documents\",\"Aperçu à droite : changer un statut, prendre une tâche, appeler quelqu'un sans quitter la recherche\",\"Sur téléphone, un onglet Chercher dans la barre du bas, avec actions rapides et tes tâches\"]},{\"version\":\"0.6.19\",\"date\":\"2026-11-25\",\"title\":\"Des emails qui arrivent\",\"items\":[\"Tous les emails refaits au même design : activation, mot de passe, invitations, sécurité, abonnement\",\"Alerte par email quand ton mot de passe, ton adresse ou un compte relié change\",\"« Pendant ton absence » : un email si une mention ou une tâche reste non lue, à couper dans Réglages\"]},{\"version\":\"0.6.18\",\"date\":\"2026-11-25\",\"title\":\"Les offres arrivent\",\"items\":[\"Trois offres par groupe : Gratuit jusqu'à 5 membres, Équipe à 10 € par mois avec 30 jours d'essai, Fondateur à 49 € par an\",\"Paiement par Stripe dans une petite fenêtre, renouvellement automatique, résiliation en un clic\",\"Un groupe qui dépasse son offre passe en lecture seule : rien n'est supprimé, tout revient au paiement\"]},{\"version\":\"0.6.17\",\"date\":\"2026-11-25\",\"title\":\"GitHub plus sûr\",\"items\":[\"Ton jeton GitHub est chiffré sur le serveur et ne reste plus dans l'appareil\",\"Nouvelle connexion GitHub : tu choisis les dépôts auxquels Kollab a accès\",\"Rien à refaire : la connexion actuelle continue de marcher\"]},{\"version\":\"0.6.16\",\"date\":\"2026-11-25\",\"title\":\"Un accueil qui se range\",\"items\":[\"Organiser l'accueil : on attrape un bloc et on le pose où on veut, aussi dans l'appli bureau\",\"Tire le coin d'un bloc pour changer sa hauteur, ou le passer en large ou étroit\",\"Une colonne vide laisse toute la place à l'autre\"]},{\"version\":\"0.6.15\",\"date\":\"2026-11-25\",\"title\":\"Des documents qui font pro\",\"items\":[\"Nouvelle mise en page : grand titre, résumé en tête, parties numérotées dans la marge\",\"Modèles refaits, avec une consigne grise dans chaque partie vide\",\"Tableaux, images (coller ou glisser), surlignage et couleurs de texte\",\"Tape / pour insérer un tableau, une liste à cocher, une image…\",\"Le PDF reprend la même mise en page\"]},{\"version\":\"0.6.12\",\"date\":\"2026-11-24\",\"title\":\"Des documents qui se voient\",\"items\":[\"Chaque document a un type et sa couleur : compte rendu, daily, spec, rétro, cahier des charges\",\"Nouveau document : choisis un modèle, il s'ouvre déjà rempli (date, présents, sprint, tâches de chacun)\",\"Épingle les documents importants pour toute l'équipe\",\"Les cases « À faire » deviennent des tâches du tableau en un clic, et se cochent quand la tâche est finie\",\"Sommaire à côté du document, barre d'outils avec des mots\"]},{\"version\":\"0.6.11\",\"date\":\"2026-11-24\",\"title\":\"Fusionner sans quitter Kollab\",\"items\":[\"Revues : Approuver, Demander des changements et Fusionner, sans passer par GitHub\",\"Après la fusion, la tâche liée passe en Terminé et la branche peut être supprimée\",\"Sprints : alerte quand un sprint dépasse le rythme habituel de l'équipe\",\"Documents : export en PDF, prêt à envoyer\",\"Fiche tâche : mêmes mots et même ordre sur ordinateur et téléphone\"]},{\"version\":\"0.6.10\",\"date\":\"2026-11-24\",\"title\":\"Le téléphone au doigt\",\"items\":[\"Chat bord à bord : la zone d'écriture tient sur une ligne\",\"Clavier ouvert : le dernier message et la zone d'écriture restent visibles\",\"Défilement plus fluide partout, sans zoom ni élastique\",\"Tableau : un doigt posé ne bloque plus le défilement\",\"Les messages courts s'affichent en haut et ne cachent plus les boutons\"]},{\"version\":\"0.6.9\",\"date\":\"2026-11-24\",\"title\":\"Ta présence, comme dans Teams\",\"items\":[\"Disponible, Occupé, Ne pas déranger, Absent ou Invisible, depuis le menu en bas à gauche\",\"Une durée au choix, puis retour à Disponible\",\"Ne pas déranger : pas de sonnerie ni de notification, l'appel reste en « Appel manqué »\",\"Invisible : tu parais hors ligne pour l'équipe\",\"Pastille barrée ou creuse sur les photos\"]},{\"version\":\"0.6.8\",\"date\":\"2026-11-24\",\"title\":\"Salons, fichiers et ton compte Discord\",\"items\":[\"Crée, renomme et supprime tes salons ; un salon supprimé se restaure depuis la corbeille\",\"Joins des fichiers et des images dans le chat : trombone, glisser-déposer ou coller\",\"Relie ton compte Discord : tes messages Discord s'affichent de ton côté\",\"L'historique des salons Discord arrive dans Kollab, fichiers compris\"]},{\"version\":\"0.6.7\",\"date\":\"2026-11-24\",\"title\":\"De vrais appels\",\"items\":[\"Icônes appel et vidéo en haut du chat, à la place de « Lancer le vocal »\",\"Appelle une personne depuis la liste des membres en ligne\",\"Ça sonne chez les autres : Décrocher, Refuser ou En vidéo\",\"Appel en plein écran, réductible en petite fenêtre\",\"Partage d'écran en grand, visages à côté\",\"Sans réponse après 30 s : appel manqué dans le chat\"]},{\"version\":\"0.6.6\",\"date\":\"2026-11-24\",\"title\":\"Le téléphone, comme l'ordi\",\"items\":[\"Accueil du téléphone avec les mêmes blocs que l'ordi : tuiles, Ma journée, En retard, Activité\",\"Tableau : une colonne à la fois, onglets de couleur, étape suivante en un geste\",\"Chat plein écran, salons dans une fenêtre\",\"En-tête avec le logo, le projet et les membres en ligne\",\"Revues dans la barre du bas, Équipe et Mon compte dans Plus\"]},{\"version\":\"0.6.5\",\"date\":\"2026-11-24\",\"title\":\"La tâche et sa PR, d'abord\",\"items\":[\"Ma journée montre l'état de la PR de chaque tâche\",\"Colle le lien ou le numéro d'une PR pour la relier\",\"Tableau filtré par personne\",\"Invitations en attente visibles dans Équipe\",\"Sprints modifiables, date de début au choix, bilan des sprints terminés\",\"Lien d'invitation : inscription directe et visite pour les invités\"]},{\"version\":\"0.6.4\",\"date\":\"2026-11-24\",\"title\":\"Discord dans le chat\",\"items\":[\"Relie ton serveur Discord une seule fois, dans une petite fenêtre\",\"Tous les salons Discord arrivent dans le chat, ceux du même nom sont fusionnés\",\"Les messages passent dans les deux sens, avec le nom et la photo de chacun\",\"Bouton « Relier à Discord » en haut de chaque salon\"]},{\"version\":\"0.6.3\",\"date\":\"2026-11-24\",\"title\":\"Tes projets, à chaque connexion\",\"items\":[\"Plus de présentation ni de projet à refaire quand tu te reconnectes\",\"La visite de l'app ne revient plus sur chaque appareil\",\"Bulle de chat en bas à droite\",\"Propose ton rôle dans Équipe, un admin le valide\"]},{\"version\":\"0.6.2\",\"date\":\"2026-11-24\",\"title\":\"Retours des testeurs\",\"items\":[\"Échéance sur les tâches, avec un calendrier et les retards en rouge\",\"Bloc Échéances sur l'accueil : en retard et cette semaine\",\"Commentaires sur les tâches, avec @mentions\",\"État de la PR sur les cartes : tests, fusionnée, brouillon\",\"Mêmes chiffres partout, avec ce qu'ils comptent\",\"Modèle Projet étudiant : les tâches arrivent dans le sprint 1\"]},{\"version\":\"0.6.1\",\"date\":\"2026-11-24\",\"title\":\"GitHub relié une bonne fois\",\"items\":[\"Connexion GitHub, Google ou Discord dans une petite fenêtre, sans quitter Kollab\",\"Sur l'ordi, la connexion s'ouvre dans le navigateur et l'app reprend toute seule\",\"Compte GitHub retrouvé sur chaque appareil, sans le relier à nouveau\"]},{\"version\":\"0.6.0\",\"date\":\"2026-11-24\",\"title\":\"Ta semaine en un coup d'œil\",\"items\":[\"Feuille de route : sprints et grosses tâches sur une frise\",\"Statut perso avec durée : En réunion, Focus, ou ton message\",\"Couleur principale au choix, fond clair, sombre ou auto\",\"Accueil en mode édition : glisse, redimensionne, masque\",\"Tâche terminée toute seule quand sa PR est fusionnée\",\"Hors ligne : tu continues, tout part au retour du réseau\",\"Résumé du lundi par email\"]},{\"version\":\"0.5.3\",\"date\":\"2026-11-19\",\"title\":\"Un projet bien lancé\",\"items\":[\"Création de projet en six étapes : nom, modèle, dépôt GitHub, équipe, rythme, Discord\",\"Couleur du projet et rôle donné dès l'invitation\",\"Premier sprint créé avec la durée choisie\",\"Fiche tâche plein écran sur téléphone\",\"Tes projets en grandes cartes, accueil téléphone épuré\"]},{\"version\":\"0.5.2\",\"date\":\"2026-11-19\",\"title\":\"Chaque projet a son visage\",\"items\":[\"Logo de projet, ou un visuel propre à chaque projet\",\"Historique des actions de l'équipe\",\"Rôles dans l'équipe attribués par les admins\",\"Saisies dans une fenêtre au centre, au-dessus du clavier\",\"Fiche tâche plus colorée, documents avec modèles et cases à cocher\",\"Accueil téléphone repensé, profil façon appli mobile\"]},{\"version\":\"0.5.1\",\"date\":\"2026-11-19\",\"title\":\"Plus agréable au doigt\",\"items\":[\"Téléphone soigné partout : en-tête, fenêtres, barre du bas\",\"Tableau : défilement au doigt, appui long pour déplacer\",\"Chat : zone d'écriture toujours visible\",\"« Annuler » juste après une suppression\",\"Thème sombre corrigé dans les sprints\"]},{\"version\":\"0.5.0\",\"date\":\"2026-11-18\",\"title\":\"Toute l'équipe au même endroit\",\"items\":[\"Sprints : backlog, burndown et vélocité\",\"Poker planning en direct\",\"Documents : PDF et images, avec aperçu\",\"Écrire à plusieurs dans le même document\",\"Vocal, visio et partage d'écran\",\"Recherche partout avec Ctrl+K\",\"Chat à côté de n'importe quelle page, accueil à organiser\",\"Notifications sur téléphone\"]},{\"version\":\"0.4.0\",\"date\":\"2026-11-18\",\"title\":\"Plus vivant\",\"items\":[\"Fenêtre de tâche au centre, plus visuelle\",\"Branche et PR créées toutes seules (feature/, fix/) avec choix de branche\",\"Chat : réactions, références aux tâches et PR, modifier et supprimer ses messages\",\"Invitations refaites : rôle, lien prêt à copier, emails\",\"Réglages du projet détaillés : GitHub, intégrations, données\",\"Dix modèles de projet\",\"Accueil : ma journée et activité\",\"Corbeille : rien n'est perdu pendant 30 jours\"]},{\"version\":\"0.3.0\",\"date\":\"2026-11-18\",\"title\":\"Équipe et revues\",\"items\":[\"Une tâche peut être attribuée à plusieurs personnes\",\"Filtre « Mes tâches » sur le tableau\",\"Notifications avec pastille : attribution, mention, invitation, arrivée\",\"Invitation par email pour les comptes existants\",\"Tout se met à jour en direct : tâches, chat, membres, liens, PR\",\"Page Revues : diff coloré, commentaires, tests et relance de la CI\",\"Tâche liée à une vraie PR, terminée à la fusion\",\"Thèmes personnalisés\"]},{\"version\":\"0.2.0\",\"date\":\"2026-11-18\",\"title\":\"Plusieurs projets\",\"items\":[\"Plusieurs projets par compte, avec un sélecteur en haut à gauche\",\"Modèles à la création : Scrum, Kanban simple, Projet étudiant\",\"Introduction au premier lancement et visite guidée\",\"Menu du profil, réglages du compte et réglages du projet\",\"Membres connectés en haut à droite\",\"Menu Kollab en français sur Mac\",\"Design plus sobre\"]},{\"version\":\"0.1.0\",\"date\":\"2026-11-18\",\"title\":\"Première version\",\"items\":[\"Tableau kanban avec glisser-déposer et attribution des tâches\",\"Chat du groupe avec salons, mentions, liens de PR et /tache\",\"Invitations avec droits (Admin, Membre, Invité)\",\"Profil modifiable : photo, nom, rôle, statut et couleur\",\"Connexion avec GitHub, Google, Discord ou un compte Kollab\",\"Thèmes, notifications Discord et appli bureau Windows, Mac et Linux\"]}]");
var seo_default = {
	site: "Kollab",
	pages: {
		"/": {
			"title": "Kollab : gestion de projet et revues de code pour équipes de dev",
			"description": "Tableau Scrum, chat d'équipe et relecture des PR GitHub au même endroit. Gratuit jusqu'à 5 membres, sur web, téléphone et ordinateur."
		},
		"/fonctionnalites": {
			"title": "Fonctionnalités · Kollab",
			"description": "Kanban et sprints, revues de PR GitHub, chat relié à Discord, documents, appels et visio, export PDF : tout Kollab, et sa feuille de route."
		},
		"/pour-qui": {
			"title": "Pour qui · Kollab",
			"description": "Projets étudiants, petites équipes de dev, associations tech : comment Kollab aide chaque équipe à livrer à plusieurs."
		},
		"/comparatif": {
			"title": "Kollab face à Trello, Jira et Notion · Kollab",
			"description": "Un seul outil à la place de Trello, Jira, Notion et Discord : le comparatif fonction par fonction."
		},
		"/tarifs": {
			"title": "Tarifs · Kollab",
			"description": "Gratuit jusqu'à 5 membres. Offre Équipe à 10 € par mois pour tout le groupe, 30 jours d'essai."
		},
		"/telecharger": {
			"title": "Télécharger · Kollab",
			"description": "Kollab dans le navigateur, sur iPhone et Android, et en app de bureau pour Windows, macOS et Linux."
		},
		"/nouveautes": {
			"title": "Nouveautés · Kollab",
			"description": "L'historique des versions de Kollab et ce qui a changé."
		},
		"/faq": {
			"title": "Questions fréquentes · Kollab",
			"description": "Prix, installation, taille des groupes, données : les réponses aux questions sur Kollab."
		},
		"/mentions-legales": {
			"title": "Mentions légales · Kollab",
			"description": "Éditeur, hébergeurs et propriété intellectuelle du site Kollab."
		},
		"/cgu": {
			"title": "Conditions générales d'utilisation · Kollab",
			"description": "Les conditions d'utilisation du service Kollab."
		},
		"/cgv": {
			"title": "Conditions générales de vente · Kollab",
			"description": "Abonnements Kollab : prix, paiement, renouvellement, résiliation et rétractation."
		},
		"/confidentialite": {
			"title": "Politique de confidentialité · Kollab",
			"description": "Comment Kollab traite tes données personnelles (RGPD)."
		},
		"/cookies": {
			"title": "Cookies et stockage local · Kollab",
			"description": "Kollab n'utilise que le stockage strictement nécessaire, sans traceur."
		},
		"/en": {
			"title": "Kollab: project management and code reviews for dev teams",
			"description": "Scrum board, team chat and GitHub PR reviews in one place. Free up to 5 members, on web, phone and desktop."
		},
		"/en/features": {
			"title": "Features · Kollab",
			"description": "Kanban and sprints, GitHub PR reviews, chat linked to Discord, documents, calls and video, PDF export: all of Kollab, and its roadmap."
		},
		"/en/who-its-for": {
			"title": "Who it's for · Kollab",
			"description": "Student projects, small dev teams, tech nonprofits: how Kollab helps teams ship together."
		},
		"/en/compare": {
			"title": "Kollab vs Trello, Jira and Notion · Kollab",
			"description": "One tool instead of Trello, Jira, Notion and Discord: a feature-by-feature comparison."
		},
		"/en/pricing": {
			"title": "Pricing · Kollab",
			"description": "Free up to 5 members. Team plan at €10 a month for the whole team, 30-day trial."
		},
		"/en/download": {
			"title": "Download · Kollab",
			"description": "Kollab in the browser, on iPhone and Android, and as a desktop app for Windows, macOS and Linux."
		},
		"/en/changelog": {
			"title": "Changelog · Kollab",
			"description": "Kollab's release history."
		},
		"/en/faq": {
			"title": "FAQ · Kollab",
			"description": "Price, setup, group size, data: answers about Kollab."
		},
		"/en/legal-notice": {
			"title": "Legal notice · Kollab",
			"description": "Publisher, hosting and intellectual property of Kollab."
		},
		"/en/terms": {
			"title": "Terms of use · Kollab",
			"description": "The terms of use of the Kollab service."
		},
		"/en/sales-terms": {
			"title": "Terms of sale · Kollab",
			"description": "Kollab subscriptions: prices, payment, renewal, cancellation and withdrawal."
		},
		"/en/privacy": {
			"title": "Privacy policy · Kollab",
			"description": "How Kollab handles your personal data (GDPR)."
		},
		"/en/cookies": {
			"title": "Cookies and local storage · Kollab",
			"description": "Kollab only uses strictly necessary storage, with no trackers."
		}
	},
	alternates: [
		["/", "/en"],
		["/fonctionnalites", "/en/features"],
		["/pour-qui", "/en/who-its-for"],
		["/comparatif", "/en/compare"],
		["/tarifs", "/en/pricing"],
		["/telecharger", "/en/download"],
		["/nouveautes", "/en/changelog"],
		["/faq", "/en/faq"],
		["/mentions-legales", "/en/legal-notice"],
		["/cgu", "/en/terms"],
		["/cgv", "/en/sales-terms"],
		["/confidentialite", "/en/privacy"],
		["/cookies", "/en/cookies"]
	]
};
// src/site/copy.ts
/** Adresse de chaque page dans chaque langue. */
var ROUTES = {
	home: {
		fr: "/",
		en: "/en"
	},
	features: {
		fr: "/fonctionnalites",
		en: "/en/features"
	},
	audience: {
		fr: "/pour-qui",
		en: "/en/who-its-for"
	},
	compare: {
		fr: "/comparatif",
		en: "/en/compare"
	},
	pricing: {
		fr: "/tarifs",
		en: "/en/pricing"
	},
	download: {
		fr: "/telecharger",
		en: "/en/download"
	},
	news: {
		fr: "/nouveautes",
		en: "/en/changelog"
	},
	faq: {
		fr: "/faq",
		en: "/en/faq"
	}
};
/** Retrouve la page et la langue à partir d'une adresse (sans barre finale). */
function matchRoute(path) {
	const p = path === "" ? "/" : path;
	for (const key of Object.keys(ROUTES)) for (const lang of ["fr", "en"]) if (ROUTES[key][lang] === p) return {
		key,
		lang
	};
	return null;
}
var langOf = (path) => path === "/en" || path.startsWith("/en/") ? "en" : "fr";
var COPY = {
	fr: {
		nav: {
			features: "Fonctionnalités",
			audience: "Pour qui",
			compare: "Comparatif",
			pricing: "Tarifs",
			download: "Télécharger",
			faq: "FAQ"
		},
		langSwitch: {
			label: "EN",
			title: "Read this page in English"
		},
		header: {
			home: "Kollab, accueil",
			login: "Connexion",
			try: "Essayer",
			trySuffix: "gratuitement",
			menu: "Menu",
			close: "Fermer",
			prices: "Tarifs",
			pricesFrom: "dès 0 €"
		},
		promo: {
			text: "Offre Fondateur : 49 € par an, prix bloqué. 20 places, jusqu’au 30 avril 2027.",
			short: "Fondateur : 49 € par an, prix bloqué.",
			cta: "Devenir fondateur"
		},
		footer: {
			tag: "Le code, les sprints et l'équipe au même endroit.",
			product: "Produit",
			openApp: "Ouvrir l'app",
			demo: "Démo sans compte",
			news: "Nouveautés",
			faq: "Questions fréquentes",
			legal: "Légal",
			legalNote: ""
		},
		soon: "Bientôt",
		hero: {
			titleA: "De la tâche ",
			titleHl: "à la PR fusionnée.",
			titleB: " Sans rien recopier.",
			lead: "Chaque tâche a sa branche et sa PR. Kollab suit les tests et la passe en Terminé à la fusion. Le sprint et le chat sont autour. Gratuit jusqu’à 5 membres, sur web, téléphone et ordinateur.",
			signup: "Créer mon compte",
			prices: "Gratuit jusqu’à 5 · Équipe 10 €/mois",
			demo: "Essayer sans s'inscrire",
			video: "Démonstration : une tâche glissée de colonne en colonne, puis attribuée à Léa",
			you: "Toi"
		},
		product: {
			kicker: "Le produit",
			title: "Fait pour les équipes qui livrent du code ensemble.",
			board: {
				title: "Le sprint, visible d'un coup d'œil.",
				text: "Glisse les tâches, estime en points, vois la charge de chacun. Kollab prévient si le sprint déborde.",
				alt: "Attribution d'une tâche avec la charge de chaque membre"
			},
			chat: {
				title: "Une discussion qui reste liée au travail.",
				textA: "Salons, fichiers, mentions et commande ",
				code: "/tache",
				textB: ". Tes salons Discord arrivent dans le chat, dans les deux sens.",
				video: "Démonstration : un message avec une mention, puis une tâche créée avec /tache"
			},
			phone: {
				title: "Dans ta poche aussi.",
				text: "Une vraie app sur ton téléphone. Hors ligne, tout part au retour du réseau.",
				video: "Démonstration sur téléphone : l'accueil, une tâche ouverte, puis un message envoyé dans le chat"
			},
			docs: {
				title: "Des documents qui font pro.",
				text: "Comptes rendus, specs et rétros mis en page, rangés dans des dossiers colorés. Tape / pour un tableau, une image, une liste. Export PDF en un clic.",
				video: "Démonstration : un compte rendu, le menu /, puis un tableau rempli"
			},
			calls: {
				title: "Ça sonne, on décroche.",
				text: "Appels et visio depuis le chat, partage d'écran. Ta présence : Disponible, Occupé, Ne pas déranger.",
				video: "Démonstration : un appel au salon, Léa et Sami décrochent, puis on raccroche"
			},
			home: {
				title: "Ton accueil, rangé comme tu veux.",
				text: "Tes tâches, les échéances et l’activité. Déplace et agrandis les blocs.",
				video: "Démonstration : le bloc Échéances déplacé puis agrandi sur l'accueil"
			},
			pr: {
				title: "Une tâche, sa branche, sa PR.",
				text: "Branche créée en un clic, tests suivis, diff commenté. Approuve et fusionne sans quitter Kollab : la tâche passe en Terminé.",
				video: "Démonstration : une PR, ses tests, puis Approuver et Fusionner. La tâche passe en Terminé"
			}
		},
		more: {
			kicker: "Et aussi",
			items: [
				{
					title: "Poker planning",
					text: "Tout le monde vote, les cartes se retournent ensemble."
				},
				{
					title: "Feuille de route",
					text: "Sprints et grosses tâches sur une frise."
				},
				{
					title: "Échéances",
					text: "Retards en rouge, commentaires avec @mentions."
				},
				{
					title: "Export PDF",
					text: "Sprints et documents, prêts à envoyer."
				},
				{
					title: "Écrire à plusieurs",
					text: "Chacun voit le curseur des autres."
				},
				{
					title: "Résumé du lundi",
					text: "Ta semaine par email."
				},
				{
					title: "Recherche Ctrl+K",
					text: "Tâches, messages et docs, avec aperçu."
				},
				{
					title: "Corbeille",
					text: "Rien n’est perdu pendant 30 jours."
				},
				{
					title: "Thèmes",
					text: "Ta couleur, clair, sombre ou auto."
				}
			]
		},
		integrations: {
			kicker: "Intégrations",
			title: "Branché sur les outils que tu utilises déjà.",
			items: [
				{
					name: "GitHub",
					text: "Relire, approuver, fusionner. La tâche se ferme seule.",
					color: "#0F0F14"
				},
				{
					name: "Discord",
					text: "Tes salons reliés au chat, fichiers compris.",
					color: "#5865F2"
				},
				{
					name: "Google",
					text: "Connexion en un clic.",
					color: "#1F5FC4"
				},
				{
					name: "Trello",
					text: "Ton tableau importé, colonnes et commentaires compris.",
					color: "#1868DB"
				},
				{
					name: "Notion",
					text: "Tes bases deviennent des tâches, tes pages des documents.",
					color: "#191919"
				},
				{
					name: "Jira",
					text: "Tes tickets importés depuis un simple CSV.",
					color: "#0C66E4"
				}
			]
		},
		download: {
			kicker: "Installer",
			title: "Kollab en un clic.",
			lead: "Rien à télécharger. Mises à jour automatiques.",
			open: "Ouvrir dans le navigateur",
			install: "Installer l’app",
			installed: "Installé. Kollab est dans tes apps.",
			desktop: "Ou l’app de bureau",
			ready: "Raccourcis, notifications, mises à jour auto.",
			notReady: "Bientôt. En attendant, Kollab marche dans le navigateur.",
			mine: "Ton système",
			go: "Télécharger ↓",
			os: {
				windows: "Windows 10 et 11 · .exe",
				mac: "Puces Apple et Intel · .dmg",
				linux: "AppImage"
			},
			alerts: [{
				os: "Windows",
				t: "alerte au lancement ? « Informations complémentaires », puis « Exécuter quand même »."
			}, {
				os: "macOS",
				t: "bloqué ? Réglages, Confidentialité et sécurité, « Ouvrir quand même »."
			}],
			help: {
				title: "Installer Kollab",
				ios: ["Touche Partager", "Puis « Sur l’écran d’accueil »"],
				safari: ["Menu Fichier", "Puis « Ajouter au Dock »"],
				android: ["Menu ⋮ du navigateur", "Puis « Installer l’application »"],
				chrome: ["Icône d’installation dans la barre d’adresse", "Ou menu ⋮, puis « Installer Kollab »"],
				other: ["Ton navigateur n’installe pas les apps web", "Ouvre ce site dans Chrome, Edge ou Safari"],
				close: "Compris"
			}
		},
		steps: {
			kicker: "Démarrer",
			items: [
				{
					b: "Connecte-toi",
					t: " avec GitHub, Google, Discord ou un email."
				},
				{
					b: "Invite ton équipe",
					t: " avec le lien du groupe."
				},
				{
					b: "Lance le sprint",
					t: "."
				}
			]
		},
		pricing: {
			kicker: "Tarifs",
			title: "Un prix par équipe, pas par personne.",
			titleA: "Un prix par équipe.",
			titleB: "Pas par personne.",
			sub: "Un seul outil au lieu de cinq.",
			foot: "Prix TTC, TVA non applicable. Renouvellement automatique, résiliable en un clic.",
			monthly: "Par mois",
			yearly: "Par an",
			yearlyNote: "2 mois offerts à l’année",
			compare: "Comparer les offres →",
			steps: [
				"Crée ton compte en 30 secondes.",
				"Nomme ton groupe.",
				"Paie par carte. Tu arrêtes quand tu veux."
			],
			stepsLabel: "Comment ça marche",
			plans: [
				{
					name: "Gratuit",
					price: "0 €",
					per: "",
					priceYear: "0 €",
					perYear: "",
					tag: "",
					cta: "Créer mon groupe",
					tone: "free",
					list: [
						"Jusqu’à 5 membres",
						"1 Go de fichiers",
						"Tableau, sprints, chat, documents",
						"Web, téléphone et ordinateur"
					]
				},
				{
					name: "Équipe",
					price: "10 €",
					per: "par mois",
					priceYear: "100 €",
					perYear: "par an",
					tag: "30 jours offerts, résiliable en un clic",
					cta: "Essayer 30 jours",
					tone: "team",
					list: [
						"Jusqu’à 25 membres",
						"20 Go de fichiers",
						"Discord relié au chat",
						"Appels et visio à plusieurs"
					]
				},
				{
					name: "Fondateur",
					price: "49 €",
					per: "par an, prix bloqué",
					priceYear: "49 €",
					perYear: "par an, prix bloqué",
					tag: "20 places",
					cta: "Devenir fondateur",
					tone: "founder",
					list: [
						"Tout ce qu’a Équipe",
						"Pour les 20 premières équipes",
						"Jusqu’au 30 avril 2027",
						"Ton avis compte pour la suite"
					]
				}
			]
		},
		roadmap: {
			kicker: "Feuille de route",
			title: "Ce qui arrive dans Kollab.",
			cols: [
				{
					when: "Disponible",
					color: "k-bg-mint",
					items: [
						"Tableau, sprints et poker planning",
						"Revues de PR : approuver, fusionner",
						"Chat relié aux salons Discord",
						"Appels, visio et présence",
						"Documents mis en page, dossiers, export PDF",
						"Accueil à ranger, hors ligne",
						"Import Trello, Notion et Jira"
					]
				},
				{
					when: "Ensuite",
					color: "k-bg-yellow",
					items: ["Versions des documents", "Commentaires sur un passage"]
				},
				{
					when: "Plus tard",
					color: "k-bg-lilac",
					items: ["PDF annotés ensemble", "Tableaux blancs"]
				}
			],
			history: "Voir l'historique des versions →"
		},
		faq: {
			kicker: "Questions fréquentes",
			title: "Tu te demandes peut-être…",
			items: [
				{
					q: "Kollab est-il gratuit ?",
					a: "Oui, jusqu’à 5 membres. Au-delà, l’offre Équipe coûte 10 € par mois pour tout le groupe, avec 30 jours d’essai."
				},
				{
					q: "Faut-il installer quelque chose ?",
					a: "Non, Kollab marche dans le navigateur. Il existe aussi en app pour téléphone et ordinateur."
				},
				{
					q: "Puis-je essayer sans créer de compte ?",
					a: "Oui. La démo ouvre une équipe d’exemple avec une visite guidée. Rien n’est enregistré."
				},
				{
					q: "Combien de personnes dans un groupe ?",
					a: "5 en Gratuit, 25 avec l’offre Équipe. Kollab est pensé pour 2 à 15 personnes."
				},
				{
					q: "Où sont stockées mes données ?",
					a: "À Paris, chez Supabase. Chaque groupe ne voit que ses données."
				},
				{
					q: "Faut-il un compte GitHub ?",
					a: "Non. Google, Discord ou un email suffisent. GitHub sert seulement pour les PR."
				},
				{
					q: "Et sans réseau ?",
					a: "Tu continues. Tout part au retour du réseau."
				},
				{
					q: "Je suis sur Trello, Notion ou Jira. Je dois tout refaire ?",
					a: "Non. Exporte ton projet, dépose le fichier dans Tableau › Importer : tâches, colonnes, personnes et commentaires arrivent en 2 minutes."
				},
				{
					q: "Comment inviter mon équipe ?",
					a: "Page Groupe : crée un lien d'invitation, choisis le rôle, partage-le."
				}
			]
		},
		final: {
			sub: "Gratuit jusqu’à 5 membres.",
			title: "Lance ton prochain sprint sur Kollab.",
			try: "Essayer gratuitement",
			demo: "Voir la démo",
			discord: "Rejoindre le Discord"
		},
		home: {
			tabsKicker: "Le produit",
			tabsTitle: "De la tâche à la fusion.",
			tabsSub: "Un seul outil au lieu de cinq : tableau, PR, chat, docs et appels.",
			tabs: [
				"Tâche et PR",
				"Tableau",
				"Chat",
				"Documents",
				"Appels",
				"Téléphone"
			],
			marquee: [
				"Tâche ↔ PR",
				"Kanban",
				"Revues de PR",
				"Sprints",
				"Poker planning",
				"Chat",
				"Discord",
				"Appels",
				"Documents",
				"Export PDF",
				"Feuille de route",
				"Ctrl+K",
				"Hors ligne"
			],
			marqueeLabel: "Ce que fait Kollab",
			statementA: "Moins d’onglets.",
			statementB: "Plus de code livré.",
			pause: "Mettre en pause",
			play: "Relancer",
			stats: [
				{
					n: "10 €",
					l: "par mois pour toute l’équipe"
				},
				{
					n: "2 à 15",
					l: "personnes par équipe"
				},
				{
					n: "3",
					l: "web, téléphone, ordinateur"
				}
			],
			casesKicker: "Pour qui",
			casesTitle: "Pour les équipes qui codent.",
			casesSub: "Projets étudiants, startups, associations.",
			casesMore: "Voir les exemples →",
			prev: "Précédent",
			next: "Suivant",
			explore: "Voir les fonctionnalités →"
		},
		pages: {
			features: {
				kicker: "Fonctionnalités",
				title: "Tout ce qu'il faut pour livrer à plusieurs.",
				lead: "Ce qui marche déjà, et ce qui arrive."
			},
			pricing: {
				kicker: "Tarifs",
				title: "Gratuit pour commencer, 10\xA0€ pour grandir.",
				lead: "Un prix par équipe. 30 jours d’essai sur l’offre Équipe."
			},
			download: {
				kicker: "Télécharger",
				title: "Kollab, partout où tu travailles.",
				lead: "Navigateur, téléphone, Windows, macOS et Linux."
			},
			faq: {
				kicker: "Questions fréquentes",
				title: "Les réponses aux questions qu'on nous pose."
			},
			audience: {
				kicker: "Pour qui",
				title: "Pensé pour les équipes qui codent ensemble.",
				lead: "De 2 à 15 personnes. Trois exemples."
			},
			compare: {
				kicker: "Comparatif",
				title: "Un seul outil au lieu de cinq.",
				lead: "Tableau, revues de PR, chat, documents et appels au même endroit."
			}
		},
		audiences: [
			{
				bg: "k-bg-yellow",
				who: "Projets étudiants",
				title: "Le projet de fin d'année, sans le chaos.",
				story: "Quatre étudiants, six semaines, un rendu. Chacun sait qui fait quoi.",
				points: [
					"Invitations par lien en 10 secondes",
					"Charge visible pour éviter qu’un seul fasse tout",
					"Comptes rendus exportés en PDF"
				]
			},
			{
				bg: "k-bg-coral",
				who: "Petites équipes de dev",
				title: "Le sprint et les PR au même endroit.",
				story: "Cinq devs qui jonglaient entre Trello, GitHub et Discord. Tout est maintenant au même endroit.",
				points: [
					"PR approuvée et fusionnée dans Kollab",
					"Salons Discord reliés au chat",
					"Appels et partage d’écran"
				]
			},
			{
				bg: "k-bg-mint",
				who: "Associations tech",
				title: "Des bénévoles qui avancent ensemble.",
				story: "Des bénévoles qui changent chaque année. Les nouveaux retrouvent tout dans l'historique.",
				points: [
					"Rôles et invités en lecture seule",
					"Salons par sujet",
					"Liens importants épinglés"
				]
			}
		],
		compare: {
			head: "Fonction",
			yes: "Oui",
			no: "Non",
			part: "En partie",
			rows: [
				"Tableau kanban",
				"Attribution avec la charge de chacun",
				"Chat d’équipe en direct",
				"Cartes de PR GitHub dans le chat",
				"Relecture des PR",
				"Sprints et poker planning",
				"Documents à plusieurs",
				"Appels audio et vidéo",
				"Gratuit pour les petites équipes"
			],
			note: "« En partie » : via une extension, une offre payante ou de façon limitée. Offres gratuites, novembre 2026. Les marques citées appartiennent à leurs propriétaires."
		},
		news: {
			kicker: "Nouveautés",
			title: "Ce qui a changé dans Kollab.",
			next: "Voir ce qui arrive ensuite →",
			locale: "fr-FR"
		},
		waitlist: {
			title: "Reçois les nouveautés.",
			text: "Un email par grosse nouveauté. Un par mois au plus.",
			label: "Adresse email",
			placeholder: "toi@exemple.fr",
			submit: "M'inscrire",
			sending: "Envoi…",
			done: "C'est noté.",
			error: "Échec. Réessaie dans un instant.",
			legal: "Uniquement pour ces emails. Désinscription à tout moment.",
			privacy: "Confidentialité"
		}
	},
	en: {
		nav: {
			features: "Features",
			audience: "Who it's for",
			compare: "Compare",
			pricing: "Pricing",
			download: "Download",
			faq: "FAQ"
		},
		langSwitch: {
			label: "FR",
			title: "Lire cette page en français"
		},
		header: {
			home: "Kollab, home",
			login: "Log in",
			try: "Try it",
			trySuffix: "free",
			menu: "Menu",
			close: "Close",
			prices: "Pricing",
			pricesFrom: "from €0"
		},
		promo: {
			text: "Founder offer: €49 a year, price locked. 20 spots, until April 30, 2027.",
			short: "Founder: €49 a year, price locked.",
			cta: "Become a founder"
		},
		footer: {
			tag: "Code, sprints and your team in one place.",
			product: "Product",
			openApp: "Open the app",
			demo: "Demo, no account",
			news: "Changelog",
			faq: "FAQ",
			legal: "Legal",
			legalNote: ""
		},
		soon: "Soon",
		hero: {
			titleA: "From task ",
			titleHl: "to merged PR.",
			titleB: " Nothing to copy.",
			lead: "Every task gets its branch and its PR. Kollab tracks the checks and moves it to Done when it merges. Sprint and chat built in. Free up to 5 members, on web, phone and desktop.",
			signup: "Create my account",
			prices: "Free up to 5 · Team €10/month",
			demo: "Try it without signing up",
			video: "Demo: a task dragged from column to column, then assigned to Léa",
			you: "You"
		},
		product: {
			kicker: "The product",
			title: "Built for teams that ship code together.",
			board: {
				title: "Your sprint at a glance.",
				text: "Drag tasks, estimate in points, see everyone's workload. Kollab warns you when the sprint is overloaded.",
				alt: "Assigning a task while seeing each member's workload"
			},
			chat: {
				title: "Conversations that stay tied to the work.",
				textA: "Channels, files, mentions and the ",
				code: "/tache",
				textB: " command. Your Discord channels show up in the chat, both ways.",
				video: "Demo: a message with a mention, then a task created with /tache"
			},
			phone: {
				title: "In your pocket too.",
				text: "A real app on your phone. Offline, everything syncs when you are back.",
				video: "Phone demo: the home screen, an open task, then a message sent in the chat"
			},
			docs: {
				title: "Documents that look professional.",
				text: "Meeting notes, specs and retros, nicely laid out and sorted into colored folders. Type / for a table, an image, a list. PDF export in one click.",
				video: "Demo: meeting notes, the / menu, then a table filled in"
			},
			calls: {
				title: "It rings, you pick up.",
				text: "Voice and video calls from the chat, screen sharing. Your presence: Available, Busy, Do not disturb.",
				video: "Demo: a channel call, Léa and Sami pick up, then we hang up"
			},
			home: {
				title: "Your home page, arranged your way.",
				text: "Your tasks, due dates and activity. Move and resize the blocks.",
				video: "Demo: the Due dates block moved, then resized on the home page"
			},
			pr: {
				title: "One task, its branch, its PR.",
				text: "Branch created in one click, checks tracked, diff with comments. Approve and merge without leaving Kollab: the task moves to Done.",
				video: "Demo: a PR, its checks, then Approve and Merge. The task moves to Done"
			}
		},
		more: {
			kicker: "And also",
			items: [
				{
					title: "Planning poker",
					text: "Everyone votes, the cards flip together."
				},
				{
					title: "Roadmap",
					text: "Sprints and big tasks on a timeline."
				},
				{
					title: "Due dates",
					text: "Late tasks in red, comments with @mentions."
				},
				{
					title: "PDF export",
					text: "Sprints and documents, ready to send."
				},
				{
					title: "Write together",
					text: "Everyone sees each other's cursor."
				},
				{
					title: "Monday summary",
					text: "Your week by email."
				},
				{
					title: "Ctrl+K search",
					text: "Tasks, messages and docs, with preview."
				},
				{
					title: "Trash",
					text: "Nothing is lost for 30 days."
				},
				{
					title: "Themes",
					text: "Your color, light, dark or auto."
				}
			]
		},
		integrations: {
			kicker: "Integrations",
			title: "Plugged into the tools you already use.",
			items: [
				{
					name: "GitHub",
					text: "Review, approve, merge. The task closes on its own.",
					color: "#0F0F14"
				},
				{
					name: "Discord",
					text: "Your channels linked to the chat, files included.",
					color: "#5865F2"
				},
				{
					name: "Google",
					text: "One-click sign-in.",
					color: "#1F5FC4"
				},
				{
					name: "Trello",
					text: "Your board imported, lists and comments included.",
					color: "#1868DB"
				},
				{
					name: "Notion",
					text: "Databases become tasks, pages become documents.",
					color: "#191919"
				},
				{
					name: "Jira",
					text: "Your tickets imported from a plain CSV.",
					color: "#0C66E4"
				}
			]
		},
		download: {
			kicker: "Install",
			title: "Kollab in one click.",
			lead: "Nothing to download. Automatic updates.",
			open: "Open in your browser",
			install: "Install the app",
			installed: "Installed. Kollab is in your apps.",
			desktop: "Or the desktop app",
			ready: "Shortcuts, notifications, auto updates.",
			notReady: "Soon. Meanwhile, Kollab works in your browser.",
			mine: "Your system",
			go: "Download ↓",
			os: {
				windows: "Windows 10 and 11 · .exe",
				mac: "Apple silicon and Intel · .dmg",
				linux: "AppImage"
			},
			alerts: [{
				os: "Windows",
				t: "warning on launch? “More info”, then “Run anyway”."
			}, {
				os: "macOS",
				t: "blocked? Settings, Privacy & Security, “Open Anyway”."
			}],
			help: {
				title: "Install Kollab",
				ios: ["Tap Share", "Then “Add to Home Screen”"],
				safari: ["File menu", "Then “Add to Dock”"],
				android: ["Browser menu ⋮", "Then “Install app”"],
				chrome: ["Install icon in the address bar", "Or menu ⋮, then “Install Kollab”"],
				other: ["Your browser can’t install web apps", "Open this site in Chrome, Edge or Safari"],
				close: "Got it"
			}
		},
		steps: {
			kicker: "Get started",
			items: [
				{
					b: "Sign in",
					t: " with GitHub, Google, Discord or an email."
				},
				{
					b: "Invite your team",
					t: " with the group link."
				},
				{
					b: "Start the sprint",
					t: "."
				}
			]
		},
		pricing: {
			kicker: "Pricing",
			title: "One price per team, not per person.",
			titleA: "One price per team.",
			titleB: "Not per person.",
			sub: "One tool instead of five.",
			foot: "Prices include tax (VAT not applicable). Renews automatically, cancel in one click.",
			monthly: "Monthly",
			yearly: "Yearly",
			yearlyNote: "2 months free with yearly billing",
			compare: "Compare plans →",
			steps: [
				"Create your account in 30 seconds.",
				"Name your team.",
				"Pay by card. Stop whenever you want."
			],
			stepsLabel: "How it works",
			plans: [
				{
					name: "Free",
					price: "€0",
					per: "",
					priceYear: "€0",
					perYear: "",
					tag: "",
					cta: "Create my team",
					tone: "free",
					list: [
						"Up to 5 members",
						"1 GB of files",
						"Board, sprints, chat, docs",
						"Web, phone and desktop"
					]
				},
				{
					name: "Team",
					price: "€10",
					per: "per month",
					priceYear: "€100",
					perYear: "per year",
					tag: "30 days free, cancel in one click",
					cta: "Try 30 days",
					tone: "team",
					list: [
						"Up to 25 members",
						"20 GB of files",
						"Discord linked to chat",
						"Group calls and video"
					]
				},
				{
					name: "Founder",
					price: "€49",
					per: "per year, price locked",
					priceYear: "€49",
					perYear: "per year, price locked",
					tag: "20 spots",
					cta: "Become a founder",
					tone: "founder",
					list: [
						"Everything in Team",
						"For the first 20 teams",
						"Until April 30, 2027",
						"Your feedback shapes Kollab"
					]
				}
			]
		},
		roadmap: {
			kicker: "Roadmap",
			title: "What's coming to Kollab.",
			cols: [
				{
					when: "Available",
					color: "k-bg-mint",
					items: [
						"Board, sprints and planning poker",
						"PR reviews: approve, merge",
						"Chat linked to Discord channels",
						"Calls, video and presence",
						"Laid-out documents, folders, PDF export",
						"Arrangeable home, offline mode",
						"Import from Trello, Notion and Jira"
					]
				},
				{
					when: "Next",
					color: "k-bg-yellow",
					items: ["Document versions", "Comments on a passage"]
				},
				{
					when: "Later",
					color: "k-bg-lilac",
					items: ["PDFs annotated together", "Whiteboards"]
				}
			],
			history: "See the release history →"
		},
		faq: {
			kicker: "FAQ",
			title: "You might be wondering…",
			items: [
				{
					q: "Is Kollab free?",
					a: "Yes, up to 5 members. Beyond that, the Team plan is €10 a month for the whole team, with a 30-day trial."
				},
				{
					q: "Do I need to install anything?",
					a: "No, Kollab works in the browser. There are also phone and desktop apps."
				},
				{
					q: "Can I try it without an account?",
					a: "Yes. The demo opens a sample team with a guided tour. Nothing is saved."
				},
				{
					q: "How many people per group?",
					a: "5 on Free, 25 on Team. Kollab is built for 2 to 15 people."
				},
				{
					q: "Where is my data stored?",
					a: "In Paris, with Supabase. Each group only sees its own data."
				},
				{
					q: "Do I need a GitHub account?",
					a: "No. Google, Discord or an email works. GitHub is only for PRs."
				},
				{
					q: "What if I lose my connection?",
					a: "Keep working. Everything syncs when you are back online."
				},
				{
					q: "I use Trello, Notion or Jira. Do I start over?",
					a: "No. Export your project and drop the file in Board › Import: tasks, lists, people and comments arrive in 2 minutes."
				},
				{
					q: "How do I invite my team?",
					a: "Group page: create an invite link, pick a role, share it."
				}
			]
		},
		final: {
			sub: "Free up to 5 members.",
			title: "Run your next sprint on Kollab.",
			try: "Try it free",
			demo: "See the demo",
			discord: "Join the Discord"
		},
		home: {
			tabsKicker: "The product",
			tabsTitle: "From task to merge.",
			tabsSub: "One tool instead of five: board, PRs, chat, docs and calls.",
			tabs: [
				"Task and PR",
				"Board",
				"Chat",
				"Documents",
				"Calls",
				"Phone"
			],
			marquee: [
				"Task ↔ PR",
				"Kanban",
				"PR reviews",
				"Sprints",
				"Planning poker",
				"Chat",
				"Discord",
				"Calls",
				"Documents",
				"PDF export",
				"Roadmap",
				"Ctrl+K",
				"Offline"
			],
			marqueeLabel: "What Kollab does",
			statementA: "Fewer tabs.",
			statementB: "More shipped code.",
			pause: "Pause",
			play: "Play",
			stats: [
				{
					n: "€10",
					l: "a month for the whole team"
				},
				{
					n: "2 to 15",
					l: "people per team"
				},
				{
					n: "3",
					l: "web, phone, desktop"
				}
			],
			casesKicker: "Who it's for",
			casesTitle: "For teams that code.",
			casesSub: "Student projects, startups, nonprofits.",
			casesMore: "See examples →",
			prev: "Previous",
			next: "Next",
			explore: "See all features →"
		},
		pages: {
			features: {
				kicker: "Features",
				title: "Everything you need to ship together.",
				lead: "What works today, and what's next."
			},
			pricing: {
				kicker: "Pricing",
				title: "Free to start, €10 to grow.",
				lead: "One price per team. 30-day trial on the Team plan."
			},
			download: {
				kicker: "Download",
				title: "Kollab, wherever you work.",
				lead: "Browser, phone, Windows, macOS and Linux."
			},
			faq: {
				kicker: "FAQ",
				title: "Answers to the questions we get."
			},
			audience: {
				kicker: "Who it's for",
				title: "Made for teams that code together.",
				lead: "From 2 to 15 people. Three examples."
			},
			compare: {
				kicker: "Compare",
				title: "One tool instead of five.",
				lead: "Board, PR reviews, chat, documents and calls in one place."
			}
		},
		audiences: [
			{
				bg: "k-bg-yellow",
				who: "Student projects",
				title: "The final-year project, without the chaos.",
				story: "Four students, six weeks, one deliverable. Everyone knows who does what.",
				points: [
					"Invite links in 10 seconds",
					"Visible workload so one person doesn’t do it all",
					"Meeting notes exported to PDF"
				]
			},
			{
				bg: "k-bg-coral",
				who: "Small dev teams",
				title: "Sprints and PRs in one place.",
				story: "Five devs who juggled Trello, GitHub and Discord. Now it’s all in one place.",
				points: [
					"PRs approved and merged in Kollab",
					"Discord channels linked to the chat",
					"Calls and screen sharing"
				]
			},
			{
				bg: "k-bg-mint",
				who: "Tech nonprofits",
				title: "Volunteers moving forward together.",
				story: "Volunteers who change every year. Newcomers find everything in the history.",
				points: [
					"Roles and read-only guests",
					"Channels by topic",
					"Pinned key links"
				]
			}
		],
		compare: {
			head: "Feature",
			yes: "Yes",
			no: "No",
			part: "Partly",
			rows: [
				"Kanban board",
				"Assignment with everyone's workload",
				"Live team chat",
				"GitHub PR cards in the chat",
				"PR reviews",
				"Sprints and planning poker",
				"Collaborative documents",
				"Voice and video calls",
				"Free for small teams"
			],
			note: "“Partly”: via an add-on, a paid plan or limited. Free plans, November 2026. Trademarks belong to their owners."
		},
		news: {
			kicker: "Changelog",
			title: "What's new in Kollab.",
			next: "See what's coming next →",
			locale: "en-GB"
		},
		waitlist: {
			title: "Get the news.",
			text: "One email per big feature. One a month at most.",
			label: "Email address",
			placeholder: "you@example.com",
			submit: "Sign me up",
			sending: "Sending…",
			done: "You're on the list.",
			error: "Failed. Try again in a moment.",
			legal: "Only for these emails. Unsubscribe anytime.",
			privacy: "Privacy (in French)"
		}
	}
};
/** Valeurs du comparatif, dans l'ordre des lignes de copy.compare.rows. */
var COMPARE_CELLS = [
	{
		kollab: true,
		trello: true,
		jira: true,
		notion: true,
		discord: false
	},
	{
		kollab: true,
		trello: false,
		jira: "part",
		notion: false,
		discord: false
	},
	{
		kollab: true,
		trello: false,
		jira: false,
		notion: "part",
		discord: true
	},
	{
		kollab: true,
		trello: false,
		jira: false,
		notion: false,
		discord: "part"
	},
	{
		kollab: true,
		trello: false,
		jira: false,
		notion: false,
		discord: false
	},
	{
		kollab: true,
		trello: false,
		jira: "part",
		notion: false,
		discord: false
	},
	{
		kollab: true,
		trello: false,
		jira: false,
		notion: true,
		discord: false
	},
	{
		kollab: true,
		trello: false,
		jira: false,
		notion: false,
		discord: true
	},
	{
		kollab: true,
		trello: "part",
		jira: "part",
		notion: "part",
		discord: true
	}
];
/** Traductions anglaises de l'historique des versions (src/changelog.json reste en français). */
var CHANGELOG_EN = {
	"0.6.26": {
		title: "Plans in plain sight",
		items: [
			"Website: pricing on the home page, “Pricing from €0” in the menu and a banner for the Founder offer",
			"Pricing page: monthly or yearly prices, and the 3 steps to payment",
			"The plan you click on the website follows you: once you sign up and create your team, the payment window opens already set"
		]
	},
	"0.6.25": {
		title: "Plans one click away",
		items: [
			"“Plan and billing” in your menu at the bottom left and in Cmd+K search",
			"Stripe checkout: 30-day trial on Team, then automatic renewal",
			"A quiet reminder when a Free plan limit gets in the way, and 3 days before the trial ends. Members can ping their admin"
		]
	},
	"0.6.24": {
		title: "File without waiting",
		items: ["A document moved into a folder goes there instantly", "If saving fails, it goes back where it was and you are told"]
	},
	"0.6.23": {
		title: "Clearer updates",
		items: ["If the desktop app update fails, you see the real reason", "A link to download the installer directly"]
	},
	"0.6.22": {
		title: "Folders for your documents",
		items: [
			"Sort documents and files into colored folders, with subfolders",
			"On a computer, drag a document onto a folder to file it",
			"“Move to…” everywhere, phone included. Deleting a folder deletes nothing inside"
		]
	},
	"0.6.21": {
		title: "Bring your project",
		items: [
			"Import from Trello, Notion or Jira: drop the export file and your Kollab board fills up before your eyes",
			"Columns, people, due dates, points and comments carried over; Notion pages become documents",
			"You choose where each column goes before importing. The file never leaves your device"
		]
	},
	"0.6.20": {
		title: "Find anything, act right away",
		items: [
			"Ctrl+K search now covers chat messages and the full text of documents",
			"Preview on the right: change a status, take a task, call someone without leaving the search",
			"On phone, a Search tab in the bottom bar with quick actions and your tasks"
		]
	},
	"0.6.19": {
		title: "Emails that arrive",
		items: [
			"Every email redesigned in one style: activation, password, invitations, security, billing",
			"An email alert when your password, address or a linked account changes",
			"“While you were away”: one email when a mention or task stays unread, can be turned off in Settings"
		]
	},
	"0.6.18": {
		title: "Plans are here",
		items: [
			"Three plans per team: Free up to 5 members, Team at €10 a month with a 30-day trial, Founder at €49 a year",
			"Pay with Stripe in a small window, automatic renewal, cancel in one click",
			"A team over its plan becomes read-only: nothing is deleted, everything comes back once paid"
		]
	},
	"0.6.15": {
		title: "Documents that look professional",
		items: [
			"New layout: large title, summary up top, numbered sections in the margin",
			"Redesigned templates, with a grey hint in each empty section",
			"Tables, images (paste or drop), highlighting and text colors",
			"Type / to insert a table, a checklist, an image…",
			"The PDF uses the same layout"
		]
	},
	"0.6.8": {
		title: "Channels, files and your Discord account",
		items: [
			"Create, rename and delete channels; a deleted channel can be restored from the bin",
			"Attach files and images in chat: paperclip, drag and drop or paste",
			"Link your Discord account: your Discord messages show on your side",
			"Discord channel history comes into Kollab, files included"
		]
	},
	"0.6.2": {
		title: "Tester feedback",
		items: [
			"Due dates on tasks, with a calendar and late tasks in red",
			"Due dates block on the home page: late and this week",
			"Comments on tasks, with @mentions",
			"PR state on cards: checks, merged, draft",
			"Same numbers everywhere, with what they count",
			"Student project template: tasks land in sprint 1"
		]
	},
	"0.6.1": {
		title: "GitHub linked once and for all",
		items: [
			"GitHub, Google or Discord sign-in in a small window, without leaving Kollab",
			"On desktop, sign-in opens in the browser and the app picks up on its own",
			"Your GitHub account on every device, no need to link it again"
		]
	},
	"0.6.0": {
		title: "Your week at a glance",
		items: [
			"Roadmap: sprints and big tasks on a timeline",
			"Personal status with a duration: In a meeting, Focus, or your own message",
			"Pick your main color, light, dark or auto",
			"Edit mode for the home page: drag, resize, hide",
			"A task closes on its own when its PR merges",
			"Offline: keep working, everything syncs when you are back",
			"Monday summary by email"
		]
	},
	"0.5.3": {
		title: "A project off to a good start",
		items: [
			"Six-step project setup: name, template, GitHub repo, team, rhythm, Discord",
			"Project color and role set right in the invitation",
			"First sprint created with the length you chose",
			"Full-screen task view on phone",
			"Your projects as big cards, cleaner phone home"
		]
	},
	"0.5.2": {
		title: "Every project has its own face",
		items: [
			"Project logo, or a visual of its own for each project",
			"Team activity history",
			"Team roles assigned by admins",
			"Inputs in a centered window, above the keyboard",
			"More colorful task view, documents with templates and checkboxes",
			"Redesigned phone home, mobile-style profile"
		]
	},
	"0.5.1": {
		title: "Nicer under your thumb",
		items: [
			"Polished phone layout everywhere: header, windows, bottom bar",
			"Board: swipe to scroll, long press to move",
			"Chat: the message box always stays visible",
			"“Undo” right after a deletion",
			"Dark theme fixed in sprints"
		]
	},
	"0.5.0": {
		title: "The whole team in one place",
		items: [
			"Sprints: backlog, burndown and velocity",
			"Live planning poker",
			"Documents: PDFs and images, with preview",
			"Write together in the same document",
			"Calls that ring, video, screen sharing and Do not disturb",
			"Search everything with Ctrl+K",
			"Chat next to any page, home you can arrange",
			"Notifications on phone"
		]
	},
	"0.4.0": {
		title: "More alive",
		items: [
			"Centered task window, more visual",
			"Branch and PR created for you (feature/, fix/) with a branch picker",
			"Chat: reactions, task and PR references, edit and delete your messages",
			"Invitations redone: role, link ready to copy, emails",
			"Detailed project settings: GitHub, integrations, data",
			"Ten project templates",
			"Home: my day and activity",
			"Trash: nothing is lost for 30 days"
		]
	},
	"0.3.0": {
		title: "Team and reviews",
		items: [
			"A task can be assigned to several people",
			"“My tasks” filter on the board",
			"Notifications with a badge: assignment, mention, invitation, new member",
			"Email invitation for existing accounts",
			"Everything updates live: tasks, chat, members, links, PRs",
			"Reviews page: colored diff, comments, checks and CI re-runs",
			"Task linked to a real PR, closed when it merges",
			"Custom themes"
		]
	},
	"0.2.0": {
		title: "Several projects",
		items: [
			"Several projects per account, with a switcher at the top left",
			"Templates at creation: Scrum, Simple kanban, Student project",
			"Intro on first launch and guided tour",
			"Profile menu, account settings and project settings",
			"Online members at the top right",
			"Kollab menu on Mac",
			"Cleaner design"
		]
	},
	"0.1.0": {
		title: "First release",
		items: [
			"Kanban board with drag and drop and task assignment",
			"Group chat with channels, mentions, PR links and /tache",
			"Invitations with permissions (Admin, Member, Guest)",
			"Editable profile: photo, name, role, status and color",
			"Sign in with GitHub, Google, Discord or a Kollab account",
			"Themes, Discord notifications and desktop app for Windows, Mac and Linux"
		]
	},
	"0.6.16": {
		title: "A home page you can arrange",
		items: [
			"Arrange the home page: grab a block and drop it where you want, in the desktop app too",
			"Drag the corner of a block to change its height, or make it wide or narrow",
			"An empty column leaves all the room to the other one"
		]
	},
	"0.6.12": {
		title: "Documents you can tell apart",
		items: [
			"Each document has a type and its color: meeting notes, daily, spec, retro, requirements",
			"New document: pick a template, it opens already filled in (date, attendees, sprint, everyone’s tasks)",
			"Pin key documents for the whole team",
			"To-do boxes become board tasks in one click, and tick themselves when the task is done",
			"Outline next to the document, toolbar with words"
		]
	},
	"0.6.11": {
		title: "Merge without leaving Kollab",
		items: [
			"Reviews: Approve, Request changes and Merge, without going to GitHub",
			"After the merge, the linked task moves to Done and the branch can be deleted",
			"Sprints: a warning when a sprint goes beyond the team’s usual pace",
			"Documents: PDF export, ready to send",
			"Task view: same words and same order on desktop and phone"
		]
	},
	"0.6.10": {
		title: "Made for your thumb",
		items: [
			"Edge-to-edge chat: the message box fits on one line",
			"Keyboard open: the last message and the message box stay visible",
			"Smoother scrolling everywhere, no zoom or bounce",
			"Board: a resting finger no longer blocks scrolling",
			"Short messages show at the top and no longer hide the buttons"
		]
	},
	"0.6.9": {
		title: "Your presence, like in Teams",
		items: [
			"Available, Busy, Do not disturb, Away or Invisible, from the menu at the bottom left",
			"Pick a duration, then back to Available",
			"Do not disturb: no ringing or notification, the call shows as missed",
			"Invisible: you look offline to the team",
			"Crossed or hollow dot on profile photos"
		]
	},
	"0.6.7": {
		title: "Real calls",
		items: [
			"Call and video icons at the top of the chat",
			"Call someone from the list of online members",
			"It rings for the others: Answer, Decline or With video",
			"Full-screen call, can shrink to a small window",
			"Screen sharing in large, faces on the side",
			"No answer after 30 s: missed call in the chat"
		]
	},
	"0.6.6": {
		title: "The phone, like the desktop",
		items: [
			"Phone home with the same blocks as desktop: tiles, My day, Late, Activity",
			"Board: one column at a time, colored tabs, next step in one gesture",
			"Full-screen chat, channels in a window",
			"Header with the logo, the project and online members",
			"Reviews in the bottom bar, Team and My account under More"
		]
	},
	"0.6.5": {
		title: "The task and its PR, first",
		items: [
			"My day shows the PR state of each task",
			"Paste a PR link or number to link it",
			"Board filtered by person",
			"Pending invitations visible in Team",
			"Editable sprints, start date of your choice, summary of finished sprints",
			"Invite link: direct sign-up and a tour for guests"
		]
	},
	"0.6.4": {
		title: "Discord in the chat",
		items: [
			"Link your Discord server once, in a small window",
			"All Discord channels come into the chat, those with the same name are merged",
			"Messages go both ways, with everyone’s name and photo",
			"“Link to Discord” button at the top of each channel"
		]
	},
	"0.6.3": {
		title: "Your projects, every time you sign in",
		items: [
			"No more intro or project to redo when you sign back in",
			"The app tour no longer comes back on every device",
			"Chat bubble at the bottom right",
			"Suggest your role in Team, an admin approves it"
		]
	}
};
// src/site/Site.tsx
/** Lien d'invitation au serveur Discord de Kollab. Laisser vide pour masquer le bouton. */
var DISCORD_URL = "";
var APP_URL = "/app/";
/** Démo sans compte : une équipe d'exemple, avec une visite guidée. */
var DEMO_URL = "/app/?demo=1";
/** Boutons d'offre : inscription, puis la fenêtre de paiement s'ouvre seule avec l'offre choisie. */
var SIGNUP_URL = "/app/?inscription";
var offerUrl = (tone, yearly = false) => tone === "team" ? `${SIGNUP_URL}&offre=${yearly ? "team_year" : "team_month"}` : tone === "founder" ? `${SIGNUP_URL}&offre=founder` : SIGNUP_URL;
var RELEASES_URL = "https://github.com/ambroise-boutrin/kollab/releases/latest";
var RELEASES_API = "https://api.github.com/repos/ambroise-boutrin/kollab/releases?per_page=10";
var YEAR = (/* @__PURE__ */ new Date()).getFullYear();
/**
* Chaque lien du site recharge la page : la langue est donc fixée au chargement, d'après l'adresse
* (/en/… pour l'anglais, le reste en français).
*/
var PATH = window.location.pathname.replace(/\/+$/, "");
var LANG = langOf(PATH);
var t = COPY[LANG];
var to = (key) => ROUTES[key][LANG];
var DOWNLOADS = [
	{
		os: "windows",
		name: "Windows"
	},
	{
		os: "mac",
		name: "macOS"
	},
	{
		os: "linux",
		name: "Linux"
	}
];
function detectOs() {
	const ua = navigator.userAgent;
	if (/Windows/i.test(ua)) return "windows";
	if (/Mac OS X|Macintosh/i.test(ua) && !/iPhone|iPad/i.test(ua)) return "mac";
	if (/Linux/i.test(ua) && !/Android/i.test(ua)) return "linux";
	return "";
}
/** Fait apparaître les blocs `.reveal` en fondu court quand ils entrent à l'écran. */
function useReveal() {
	useEffect(() => {
		const els = document.querySelectorAll(".reveal");
		if (!("IntersectionObserver" in window)) {
			els.forEach((el) => el.classList.add("shown"));
			return;
		}
		const io = new IntersectionObserver((entries) => {
			for (const e of entries) if (e.isIntersecting) {
				e.target.classList.add("shown");
				io.unobserve(e.target);
			}
		}, { rootMargin: "0px 0px -8% 0px" });
		els.forEach((el) => io.observe(el));
		return () => io.disconnect();
	}, []);
}
var reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
/** Un curseur de coéquipier, comme dans une session à plusieurs. */
function Cursor({ name, color, style }) {
	return /* @__PURE__ */ jsxs("span", {
		className: "k-cursor",
		style: {
			...style,
			"--c": color
		},
		"aria-hidden": "true",
		children: [/* @__PURE__ */ jsx("svg", {
			width: "18",
			height: "20",
			viewBox: "0 0 18 20",
			children: /* @__PURE__ */ jsx("path", {
				d: "M1 1l15 7.5-6.5 1.6L6.6 18z",
				fill: "var(--c)",
				stroke: "#fff",
				strokeWidth: "1.5",
				strokeLinejoin: "round"
			})
		}), /* @__PURE__ */ jsx("span", { children: name })]
	});
}
/** Médias de l'app : version anglaise des captures et vidéos sur les pages /en. */
var media = (name, ext) => `/vitrine/${name}${LANG === "en" ? "-en" : ""}.${ext}`;
/** Vidéo en boucle qui ne se charge et ne joue qu'une fois visible à l'écran. */
function LoopVideo({ name, label }) {
	const ref = useRef(null);
	useEffect(() => {
		const v = ref.current;
		if (!v || !("IntersectionObserver" in window)) return;
		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting) {
				v.preload = "auto";
				v.play().catch(() => {});
			} else v.pause();
		}, { rootMargin: "200px" });
		io.observe(v);
		return () => io.disconnect();
	}, []);
	return /* @__PURE__ */ jsx("video", {
		ref,
		src: media(`demo-${name}`, "mp4"),
		poster: media(`demo-${name}`, "webp"),
		muted: true,
		loop: true,
		playsInline: true,
		preload: "none",
		"aria-label": label
	});
}
/** Une vidéo de l'app par public : attribution, chat, téléphone. */
var AUD_DEMOS = [
	"attribution",
	"chat",
	"telephone"
];
function AudShot({ i }) {
	const name = AUD_DEMOS[i % AUD_DEMOS.length];
	const [still] = useState(reducedMotion);
	return /* @__PURE__ */ jsx("div", {
		className: `k-case-media${name === "telephone" ? " is-phone" : ""}`,
		children: still ? /* @__PURE__ */ jsx("img", {
			src: media(`demo-${name}`, "webp"),
			alt: "",
			loading: "lazy",
			decoding: "async"
		}) : /* @__PURE__ */ jsx(LoopVideo, {
			name,
			label: ""
		})
	});
}
/** Une vraie prise de l'app en boucle (sans son). Image fixe si l'utilisateur préfère moins d'animations. */
function Demo({ name, label, children, className = "" }) {
	const [still] = useState(reducedMotion);
	return /* @__PURE__ */ jsxs("div", {
		className: `k-shot k-video ${className}`,
		children: [still ? /* @__PURE__ */ jsx("img", {
			src: media(`demo-${name}`, "webp"),
			alt: label,
			loading: "lazy",
			decoding: "async"
		}) : /* @__PURE__ */ jsx(LoopVideo, {
			name,
			label
		}), children]
	});
}
/** Vidéo de l'app sur téléphone, dans un cadre de téléphone. Image fixe si l'animation est réduite. */
function PhoneDemo() {
	const [still] = useState(reducedMotion);
	const label = t.product.phone.video;
	return /* @__PURE__ */ jsx("div", {
		className: "k-phone",
		children: still ? /* @__PURE__ */ jsx("img", {
			src: media("demo-telephone", "webp"),
			alt: label,
			loading: "lazy",
			decoding: "async"
		}) : /* @__PURE__ */ jsx(LoopVideo, {
			name: "telephone",
			label
		})
	});
}
function Soon() {
	return /* @__PURE__ */ jsx("span", {
		className: "k-soon",
		children: t.soon
	});
}
var NAV = [
	"features",
	"audience",
	"download"
];
/** L'offre Fondateur ferme le 30 avril 2027 au soir : le bandeau disparaît ensuite. */
var FOUNDER_OPEN = Date.now() < Date.UTC(2027, 4, 1);
var FOOTER_NAV = [
	"features",
	"audience",
	"compare",
	"pricing",
	"download"
];
/** Lien vers la même page dans l'autre langue (pages juridiques comprises). */
function LangSwitch({ current }) {
	const other = LANG === "fr" ? "en" : "fr";
	const legal = findLegal(PATH);
	const href = legal ? legalAlternate(legal.doc, other) : ROUTES[current ?? "home"][other];
	return /* @__PURE__ */ jsx("a", {
		className: "k-link k-lang",
		href,
		hrefLang: other,
		lang: other,
		title: t.langSwitch.title,
		children: t.langSwitch.label
	});
}
/** Bandeau jaune de l'offre Fondateur, en haut de chaque page (jusqu'au 30 avril 2027). */
function Promo() {
	return /* @__PURE__ */ jsxs("a", {
		className: "k-promo",
		href: offerUrl("founder"),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "k-hide-sm",
				children: t.promo.text
			}),
			/* @__PURE__ */ jsx("span", {
				className: "k-show-sm",
				children: t.promo.short
			}),
			/* @__PURE__ */ jsxs("u", { children: [t.promo.cta, " →"] })
		]
	});
}
function Header({ current }) {
	const [open, setOpen] = useState(false);
	useEffect(() => {
		if (!open) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const onKey = (e) => {
			if (e.key === "Escape") setOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = prev;
			window.removeEventListener("keydown", onKey);
		};
	}, [open]);
	const links = NAV.map((k) => /* @__PURE__ */ jsx("a", {
		href: to(k),
		"aria-current": current === k ? "page" : void 0,
		children: t.nav[k]
	}, k));
	return /* @__PURE__ */ jsxs("header", {
		className: `k-header${open ? " open" : ""}`,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "k-wrap k-header-row",
			children: [
				/* @__PURE__ */ jsxs("a", {
					href: to("home"),
					className: "k-brand",
					"aria-label": t.header.home,
					children: [/* @__PURE__ */ jsx(LogoMark, { size: 26 }), "Kollab"]
				}),
				/* @__PURE__ */ jsx("nav", {
					className: "k-nav",
					"aria-label": "Pages",
					children: links
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "k-header-cta",
					children: [
						/* @__PURE__ */ jsx(LangSwitch, { current }),
						/* @__PURE__ */ jsxs("a", {
							className: "k-link k-prices",
							href: to("pricing"),
							"aria-current": current === "pricing" ? "page" : void 0,
							children: [t.header.prices, /* @__PURE__ */ jsxs("span", {
								className: "k-hide-sm",
								children: [" ", t.header.pricesFrom]
							})]
						}),
						/* @__PURE__ */ jsx("a", {
							className: "k-link k-login",
							href: APP_URL,
							children: t.header.login
						}),
						/* @__PURE__ */ jsx("a", {
							className: "k-btn k-btn-line k-hide-md",
							href: DEMO_URL,
							children: t.final.demo
						}),
						/* @__PURE__ */ jsxs("a", {
							className: "k-btn k-btn-ink",
							href: APP_URL,
							children: [t.header.try, /* @__PURE__ */ jsx("span", {
								className: "k-hide-sm",
								children: t.header.trySuffix
							})]
						}),
						/* @__PURE__ */ jsx("button", {
							className: "k-menu-btn",
							"aria-expanded": open,
							"aria-controls": "k-menu",
							onClick: () => setOpen(!open),
							children: open ? t.header.close : t.header.menu
						})
					]
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "k-menu",
			id: "k-menu",
			hidden: !open,
			children: [/* @__PURE__ */ jsx("nav", {
				className: "k-menu-links",
				"aria-label": "Pages",
				children: [
					...NAV,
					"pricing",
					"compare",
					"news",
					"faq"
				].map((k) => /* @__PURE__ */ jsx("a", {
					href: to(k),
					"aria-current": current === k ? "page" : void 0,
					children: k === "news" ? t.footer.news : k === "faq" ? t.footer.faq : t.nav[k]
				}, k))
			}), /* @__PURE__ */ jsxs("div", {
				className: "k-menu-cta",
				children: [
					/* @__PURE__ */ jsx("a", {
						className: "k-btn k-btn-ink k-btn-lg",
						href: APP_URL,
						children: t.final.try
					}),
					/* @__PURE__ */ jsx("a", {
						className: "k-btn k-btn-line k-btn-lg",
						href: DEMO_URL,
						children: t.final.demo
					}),
					/* @__PURE__ */ jsx("a", {
						className: "k-btn k-btn-line k-btn-lg",
						href: APP_URL,
						children: t.header.login
					})
				]
			})]
		})]
	});
}
function Footer() {
	return /* @__PURE__ */ jsx("footer", {
		className: "k-footer",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "k-footer-grid",
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("a", {
						href: to("home"),
						className: "k-footer-mark",
						children: "Kollab"
					}), /* @__PURE__ */ jsx("p", {
						className: "k-footer-tag",
						children: t.footer.tag
					})] }),
					/* @__PURE__ */ jsxs("nav", {
						"aria-label": t.footer.product,
						children: [
							/* @__PURE__ */ jsx("h2", {
								className: "k-footer-h",
								children: t.footer.product
							}),
							/* @__PURE__ */ jsx("a", {
								href: APP_URL,
								children: t.footer.openApp
							}),
							/* @__PURE__ */ jsx("a", {
								href: DEMO_URL,
								children: t.footer.demo
							}),
							FOOTER_NAV.map((k) => /* @__PURE__ */ jsx("a", {
								href: to(k),
								children: t.nav[k]
							}, k)),
							/* @__PURE__ */ jsx("a", {
								href: to("news"),
								children: t.footer.news
							}),
							/* @__PURE__ */ jsx("a", {
								href: to("faq"),
								children: t.footer.faq
							}),
							/* @__PURE__ */ jsx("a", {
								href: "https://github.com/ambroise-boutrin/kollab",
								target: "_blank",
								rel: "noreferrer",
								children: "GitHub"
							}),
							DISCORD_URL
						]
					}),
					/* @__PURE__ */ jsxs("nav", {
						"aria-label": t.footer.legal,
						children: [
							/* @__PURE__ */ jsx("h2", {
								className: "k-footer-h",
								children: t.footer.legal
							}),
							LEGAL_DOCS[LANG].map((d) => /* @__PURE__ */ jsx("a", {
								href: d.path,
								children: d.title
							}, d.path)),
							t.footer.legalNote && /* @__PURE__ */ jsxs("span", {
								className: "k-footer-note",
								children: [
									"(",
									t.footer.legalNote,
									")"
								]
							})
						]
					})
				]
			}), /* @__PURE__ */ jsxs("p", {
				className: "k-footer-copy",
				children: [
					"© ",
					YEAR,
					" Kollab"
				]
			})]
		})
	});
}
/** Titre de section en deux tons : l'idée en noir, la précision en gris. Lien optionnel à droite. */
function SectionHead({ title, sub, link, as: Tag = "h2" }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "k-head reveal",
		children: [/* @__PURE__ */ jsxs(Tag, {
			className: "k-head-title",
			children: [title, sub && /* @__PURE__ */ jsxs("span", {
				className: "k-dim",
				children: [" ", sub]
			})]
		}), link && /* @__PURE__ */ jsx("a", {
			className: "k-arrow",
			href: link.href,
			children: link.label
		})]
	});
}
function HeroSection() {
	const h = t.hero;
	return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsxs("section", {
		className: "k-hero",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "k-wrap k-hero-row",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h1", {
				className: "k-hero-title fade-in",
				children: [
					h.titleA,
					h.titleHl,
					h.titleB
				]
			}), /* @__PURE__ */ jsx("p", {
				className: "k-hero-sub fade-in d1",
				children: h.lead
			})] }), /* @__PURE__ */ jsxs("div", {
				className: "k-hero-cta fade-in d1",
				children: [
					/* @__PURE__ */ jsx("a", {
						className: "k-btn k-btn-ink k-btn-xl",
						href: APP_URL,
						children: h.signup
					}),
					/* @__PURE__ */ jsx("a", {
						className: "k-hero-prices",
						href: to("pricing"),
						children: h.prices
					}),
					/* @__PURE__ */ jsxs("a", {
						className: "k-arrow",
						href: DEMO_URL,
						children: [h.demo, " →"]
					})
				]
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "k-wrap",
			children: /* @__PURE__ */ jsx("div", {
				className: "k-canvas k-bg-indigo fade-in d2",
				children: /* @__PURE__ */ jsx("div", {
					className: "k-canvas-inner",
					children: /* @__PURE__ */ jsxs(Demo, {
						name: "tableau",
						label: h.video,
						children: [/* @__PURE__ */ jsx(Cursor, {
							name: "Léa",
							color: "#C93A2E",
							style: {
								left: "84%",
								top: "18%"
							}
						}), /* @__PURE__ */ jsx(Cursor, {
							name: "Sami",
							color: "#0E7F42",
							style: {
								left: "30%",
								top: "78%"
							}
						})]
					})
				})
			})
		})]
	}) });
}
/** Bandeau de mots qui défile en continu, avec un bouton pause. Arrêté si l'animation est réduite. */
function Marquee() {
	const words = t.home.marquee;
	const [paused, setPaused] = useState(false);
	return /* @__PURE__ */ jsxs("section", {
		className: "k-marquee",
		"aria-label": t.home.marqueeLabel,
		children: [
			/* @__PURE__ */ jsx("ul", {
				className: "k-sr",
				children: words.map((w) => /* @__PURE__ */ jsx("li", { children: w }, w))
			}),
			/* @__PURE__ */ jsx("div", {
				className: `k-marquee-track${paused ? " paused" : ""}`,
				"aria-hidden": "true",
				children: [...words, ...words].map((w, n) => /* @__PURE__ */ jsx("span", { children: w }, n))
			}),
			/* @__PURE__ */ jsx("button", {
				className: "k-marquee-btn",
				onClick: () => setPaused(!paused),
				"aria-label": paused ? t.home.play : t.home.pause,
				children: paused ? "▶" : "❚❚"
			})
		]
	});
}
/**
* Le produit en onglets. La page reste blanche ; la couleur vit dans le visuel et change avec l'onglet.
* Les onglets avancent seuls tant que la section est visible, sauf si on clique ou si l'animation est réduite.
*/
function ProductTabs() {
	const p = t.product;
	const tabs = [
		{
			bg: "k-bg-ink",
			title: p.pr.title,
			text: /* @__PURE__ */ jsx(Fragment, { children: p.pr.text }),
			media: /* @__PURE__ */ jsx(Demo, {
				name: "revues",
				label: p.pr.video
			})
		},
		{
			bg: "k-bg-yellow",
			title: p.board.title,
			text: /* @__PURE__ */ jsx(Fragment, { children: p.board.text }),
			media: /* @__PURE__ */ jsx(Demo, {
				name: "attribution",
				label: p.board.alt
			})
		},
		{
			bg: "k-bg-coral",
			title: p.chat.title,
			text: /* @__PURE__ */ jsxs(Fragment, { children: [
				p.chat.textA,
				/* @__PURE__ */ jsx("code", { children: p.chat.code }),
				p.chat.textB
			] }),
			media: /* @__PURE__ */ jsx(Demo, {
				name: "chat",
				label: p.chat.video
			})
		},
		{
			bg: "k-bg-lilac",
			title: p.docs.title,
			text: /* @__PURE__ */ jsx(Fragment, { children: p.docs.text }),
			media: /* @__PURE__ */ jsx(Demo, {
				name: "documents",
				label: p.docs.video
			})
		},
		{
			bg: "k-bg-indigo",
			title: p.calls.title,
			text: /* @__PURE__ */ jsx(Fragment, { children: p.calls.text }),
			media: /* @__PURE__ */ jsx(Demo, {
				name: "appel",
				label: p.calls.video
			})
		},
		{
			bg: "k-bg-mint",
			title: p.phone.title,
			text: /* @__PURE__ */ jsx(Fragment, { children: p.phone.text }),
			media: /* @__PURE__ */ jsx(PhoneDemo, {})
		}
	];
	const [i, setI] = useState(0);
	const [auto, setAuto] = useState(() => !reducedMotion());
	const ref = useRef(null);
	useEffect(() => {
		if (!auto || !ref.current) return;
		let timer = 0;
		const io = new IntersectionObserver(([e]) => {
			window.clearInterval(timer);
			if (e.isIntersecting) timer = window.setInterval(() => setI((n) => (n + 1) % tabs.length), 7e3);
		}, { threshold: .4 });
		io.observe(ref.current);
		return () => {
			io.disconnect();
			window.clearInterval(timer);
		};
	}, [auto, tabs.length]);
	const tab = tabs[i];
	return /* @__PURE__ */ jsx("section", {
		ref,
		id: "produit",
		className: "k-section k-tabs",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [
				/* @__PURE__ */ jsx(SectionHead, {
					title: t.home.tabsTitle,
					sub: t.home.tabsSub,
					link: {
						href: to("features"),
						label: t.home.explore
					}
				}),
				/* @__PURE__ */ jsx("div", {
					className: "k-tablist",
					role: "tablist",
					"aria-label": t.home.tabsKicker,
					children: tabs.map((_, n) => /* @__PURE__ */ jsxs("button", {
						role: "tab",
						id: `tab-${n}`,
						"aria-selected": n === i,
						"aria-controls": "tab-panel",
						className: n === i ? auto ? "on run" : "on" : void 0,
						onClick: () => {
							setAuto(false);
							setI(n);
						},
						children: [t.home.tabs[n], /* @__PURE__ */ jsx("span", {
							className: "k-tab-bar",
							"aria-hidden": "true"
						})]
					}, n))
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "k-tabpanel",
					id: "tab-panel",
					role: "tabpanel",
					"aria-labelledby": `tab-${i}`,
					children: [/* @__PURE__ */ jsx("div", {
						className: `k-tabmedia ${tab.bg}${i === tabs.length - 1 ? " k-tabmedia-phone" : ""}`,
						children: tab.media
					}, i), /* @__PURE__ */ jsxs("div", {
						className: "k-tabtext",
						children: [/* @__PURE__ */ jsx("h3", { children: tab.title }), /* @__PURE__ */ jsx("p", { children: tab.text })]
					}, `t${i}`)]
				})
			]
		})
	});
}
/** Grande phrase à gauche, chiffres vrais à droite, séparés par un filet. */
function StatementSection() {
	return /* @__PURE__ */ jsx("section", {
		className: "k-section",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap k-statement",
			children: [/* @__PURE__ */ jsxs("p", {
				className: "k-quote reveal",
				children: [
					t.home.statementA,
					" ",
					/* @__PURE__ */ jsx("span", {
						className: "k-dim",
						children: t.home.statementB
					})
				]
			}), /* @__PURE__ */ jsx("dl", {
				className: "k-stats",
				children: t.home.stats.map((x) => /* @__PURE__ */ jsxs("div", {
					className: "reveal",
					children: [/* @__PURE__ */ jsx("dt", { children: x.n }), /* @__PURE__ */ jsx("dd", { children: x.l })]
				}, x.l))
			})]
		})
	});
}
/** Exemples d'équipes en carrousel horizontal, avec compteur. */
function CasesSection() {
	const track = useRef(null);
	const [n, setN] = useState(0);
	const items = t.audiences;
	const go = (d) => {
		const el = track.current;
		if (!el) return;
		const card = el.children[0];
		const step = card ? card.offsetWidth + 16 : el.clientWidth;
		el.scrollBy({
			left: d * step,
			behavior: reducedMotion() ? "auto" : "smooth"
		});
	};
	const onScroll = () => {
		const el = track.current;
		const card = el?.children[0];
		if (!el || !card) return;
		setN(Math.min(items.length - 1, Math.round(el.scrollLeft / (card.offsetWidth + 16))));
	};
	return /* @__PURE__ */ jsxs("section", {
		className: "k-section k-cases",
		children: [/* @__PURE__ */ jsx("div", {
			className: "k-wrap",
			children: /* @__PURE__ */ jsxs("div", {
				className: "k-cases-head",
				children: [/* @__PURE__ */ jsx(SectionHead, {
					title: t.home.casesTitle,
					sub: t.home.casesSub
				}), /* @__PURE__ */ jsxs("div", {
					className: "k-cases-nav",
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: "k-count",
							"aria-live": "polite",
							children: [
								n + 1,
								" / ",
								items.length
							]
						}),
						/* @__PURE__ */ jsx("button", {
							className: "k-round",
							onClick: () => go(-1),
							disabled: n === 0,
							"aria-label": t.home.prev,
							children: "←"
						}),
						/* @__PURE__ */ jsx("button", {
							className: "k-round",
							onClick: () => go(1),
							disabled: n === items.length - 1,
							"aria-label": t.home.next,
							children: "→"
						})
					]
				})]
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "k-cases-track",
			ref: track,
			onScroll,
			children: items.map((a, i) => /* @__PURE__ */ jsxs("article", {
				className: "k-case",
				children: [
					/* @__PURE__ */ jsx(AudShot, { i }),
					/* @__PURE__ */ jsx("h3", {
						className: "k-case-title",
						children: a.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "k-case-who",
						children: /* @__PURE__ */ jsxs("a", {
							className: "k-arrow",
							href: to("audience"),
							children: [a.who, " →"]
						})
					}),
					/* @__PURE__ */ jsx("p", {
						className: "k-case-story",
						children: a.story
					})
				]
			}, a.who))
		})]
	});
}
function ProductSection() {
	const p = t.product;
	return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsxs("section", {
		id: "produit",
		className: "k-section",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [/* @__PURE__ */ jsx("p", {
				className: "k-kicker reveal",
				children: p.kicker
			}), /* @__PURE__ */ jsx("h2", {
				className: "k-h2 reveal",
				children: p.title
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "k-wrap k-blocks",
			children: [
				{
					bg: "k-bg-ink",
					title: p.pr.title,
					text: /* @__PURE__ */ jsx(Fragment, { children: p.pr.text }),
					media: /* @__PURE__ */ jsx(Demo, {
						name: "revues",
						label: p.pr.video
					})
				},
				{
					bg: "k-bg-yellow",
					title: p.board.title,
					text: /* @__PURE__ */ jsx(Fragment, { children: p.board.text }),
					media: /* @__PURE__ */ jsx(Demo, {
						className: "k-shot-tilt",
						name: "attribution",
						label: p.board.alt
					})
				},
				{
					bg: "k-bg-coral",
					title: p.chat.title,
					text: /* @__PURE__ */ jsxs(Fragment, { children: [
						p.chat.textA,
						/* @__PURE__ */ jsx("code", { children: p.chat.code }),
						p.chat.textB
					] }),
					media: /* @__PURE__ */ jsx(Demo, {
						name: "chat",
						label: p.chat.video
					})
				},
				{
					bg: "k-bg-lilac",
					title: p.docs.title,
					text: /* @__PURE__ */ jsx(Fragment, { children: p.docs.text }),
					media: /* @__PURE__ */ jsx(Demo, {
						name: "documents",
						label: p.docs.video
					})
				},
				{
					bg: "k-bg-indigo",
					title: p.calls.title,
					text: /* @__PURE__ */ jsx(Fragment, { children: p.calls.text }),
					media: /* @__PURE__ */ jsx(Demo, {
						name: "appel",
						label: p.calls.video
					})
				},
				{
					bg: "k-bg-yellow",
					title: p.home.title,
					text: /* @__PURE__ */ jsx(Fragment, { children: p.home.text }),
					media: /* @__PURE__ */ jsx(Demo, {
						name: "accueil",
						label: p.home.video
					})
				},
				{
					bg: "k-bg-mint",
					title: p.phone.title,
					text: /* @__PURE__ */ jsx(Fragment, { children: p.phone.text }),
					media: /* @__PURE__ */ jsx(PhoneDemo, {}),
					phone: true
				}
			].map((b, n) => /* @__PURE__ */ jsxs("article", {
				className: `k-block${b.phone ? " k-block-phone" : ""} ${b.bg} reveal`,
				children: [/* @__PURE__ */ jsxs("div", {
					className: "k-block-text",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "k-num",
							children: String(n + 1).padStart(2, "0")
						}),
						/* @__PURE__ */ jsx("h3", { children: b.title }),
						/* @__PURE__ */ jsx("p", { children: b.text })
					]
				}), b.media]
			}, b.title))
		})]
	}) });
}
function MoreSection() {
	return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("section", {
		id: "fonctions",
		className: "k-section k-section-tight",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [/* @__PURE__ */ jsx("p", {
				className: "k-kicker reveal",
				children: t.more.kicker
			}), /* @__PURE__ */ jsx("ul", {
				className: "k-index",
				children: t.more.items.map((m) => /* @__PURE__ */ jsxs("li", {
					className: "reveal",
					children: [/* @__PURE__ */ jsxs("h3", { children: [m.title, m.soon && /* @__PURE__ */ jsx(Soon, {})] }), /* @__PURE__ */ jsx("p", { children: m.text })]
				}, m.title))
			})]
		})
	}) });
}
function IntegrationsSection() {
	return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("section", {
		className: "k-section k-section-tight",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "k-kicker reveal",
					children: t.integrations.kicker
				}),
				/* @__PURE__ */ jsx("h2", {
					className: "k-h2 reveal",
					children: t.integrations.title
				}),
				/* @__PURE__ */ jsx("ul", {
					className: "k-integ",
					children: t.integrations.items.map((i) => /* @__PURE__ */ jsxs("li", {
						className: "reveal",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "k-integ-mark",
								style: { background: i.color },
								children: i.name[0]
							}),
							/* @__PURE__ */ jsx("h3", { children: i.name }),
							/* @__PURE__ */ jsx("p", { children: i.text })
						]
					}, i.name))
				})
			]
		})
	}) });
}
/** Quelle aide afficher quand le navigateur ne propose pas d'installation directe. */
function helpKey() {
	const ua = navigator.userAgent;
	if (/iPhone|iPad|iPod/i.test(ua) || /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
	if (/Android/i.test(ua)) return /Firefox/i.test(ua) ? "other" : "android";
	if (/Firefox/i.test(ua)) return "other";
	if (/Safari/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua)) return "safari";
	if (/Chrome|Chromium|Edg/i.test(ua)) return "chrome";
	return "other";
}
var ASSET_MATCH = {
	windows: /x64-setup\.exe$/i,
	mac: /\.dmg$/i,
	linux: /\.AppImage$/i
};
/** Liens directs vers les fichiers de la dernière version : le clic télécharge, sans page GitHub. */
function useDirectLinks() {
	const [links, setLinks] = useState({});
	useEffect(() => {
		let gone = false;
		fetch(RELEASES_API).then((r) => r.ok ? r.json() : null).then((rels) => {
			if (gone || !Array.isArray(rels)) return;
			const out = {};
			for (const [os, re] of Object.entries(ASSET_MATCH)) for (const rel of rels) {
				if (rel.draft || rel.prerelease) continue;
				const hit = rel.assets?.find((x) => re.test(x.name));
				if (hit) {
					out[os] = hit.browser_download_url;
					break;
				}
			}
			setLinks(out);
		}).catch(() => {});
		return () => {
			gone = true;
		};
	}, []);
	return links;
}
function InstallHelp({ which, onClose }) {
	const h = t.download.help;
	useEffect(() => {
		const onKey = (e) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [onClose]);
	return /* @__PURE__ */ jsx("div", {
		className: "k-modal",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "k-install-title",
		onClick: onClose,
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-modal-card",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ jsx("h3", {
					id: "k-install-title",
					children: h.title
				}),
				/* @__PURE__ */ jsx("ol", {
					className: "k-install-steps",
					children: h[which].map((x, n) => /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("span", { children: n + 1 }), x] }, x))
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "k-btn k-btn-ink k-btn-lg",
					onClick: onClose,
					autoFocus: true,
					children: h.close
				})
			]
		})
	});
}
function DownloadSection() {
	const [os] = useState(detectOs);
	const links = useDirectLinks();
	const [help, setHelp] = useState(null);
	const [installed, setInstalled] = useState(false);
	const d = t.download;
	async function install() {
		const w = window;
		const ev = w.kInstall;
		if (!ev) return setHelp(helpKey());
		w.kInstall = void 0;
		await ev.prompt();
		const { outcome } = await ev.userChoice;
		if (outcome === "accepted") setInstalled(true);
	}
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		id: "telecharger",
		className: "k-section",
		children: /* @__PURE__ */ jsx("div", {
			className: "k-wrap",
			children: /* @__PURE__ */ jsxs("div", {
				className: "k-download k-download-web k-bg-lilac reveal",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("p", {
						className: "k-kicker",
						children: d.kicker
					}),
					/* @__PURE__ */ jsx("h2", {
						className: "k-h2",
						children: d.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "k-download-note",
						children: d.lead
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "k-install",
						children: [/* @__PURE__ */ jsx("a", {
							className: "k-btn k-btn-ink k-btn-lg",
							href: APP_URL,
							children: d.open
						}), installed ? /* @__PURE__ */ jsx("span", {
							className: "k-installed",
							children: d.installed
						}) : /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "k-btn k-btn-indigo k-btn-lg",
							onClick: () => void install(),
							children: d.install
						})]
					})
				] }), /* @__PURE__ */ jsxs("div", {
					className: "k-desk",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "k-desk-title",
							children: d.desktop
						}),
						/* @__PURE__ */ jsx("ul", {
							className: "k-os",
							children: DOWNLOADS.map((x) => {
								const mine = x.os === os;
								const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
									/* @__PURE__ */ jsxs("span", {
										className: "k-os-name",
										children: [x.name, mine && /* @__PURE__ */ jsx("span", {
											className: "k-mine",
											children: d.mine
										})]
									}),
									/* @__PURE__ */ jsx("span", {
										className: "k-os-detail",
										children: d.os[x.os]
									}),
									/* @__PURE__ */ jsx("span", {
										className: "k-os-go",
										children: d.go
									})
								] });
								const direct = links[x.os];
								return /* @__PURE__ */ jsx("li", {
									className: mine ? "mine" : void 0,
									children: direct ? /* @__PURE__ */ jsx("a", {
										href: direct,
										download: true,
										children: inner
									}) : /* @__PURE__ */ jsx("a", {
										href: RELEASES_URL,
										target: "_blank",
										rel: "noreferrer",
										children: inner
									})
								}, x.os);
							})
						}),
						/* @__PURE__ */ jsx("ul", {
							className: "k-alerts",
							children: d.alerts.map((a) => /* @__PURE__ */ jsxs("li", { children: [
								/* @__PURE__ */ jsx("b", { children: a.os }),
								" ",
								a.t
							] }, a.os))
						})
					]
				})]
			})
		})
	}), help && /* @__PURE__ */ jsx(InstallHelp, {
		which: help,
		onClose: () => setHelp(null)
	})] });
}
function StepsSection() {
	return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("section", {
		className: "k-section k-section-tight",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [/* @__PURE__ */ jsx("p", {
				className: "k-kicker reveal",
				children: t.steps.kicker
			}), /* @__PURE__ */ jsx("ol", {
				className: "k-steps",
				children: t.steps.items.map((s, n) => /* @__PURE__ */ jsxs("li", {
					className: "reveal",
					children: [
						/* @__PURE__ */ jsx("span", { children: n + 1 }),
						/* @__PURE__ */ jsx("b", { children: s.b }),
						s.t
					]
				}, s.b))
			})]
		})
	}) });
}
/** Tarifs : trois offres par équipe. Sur l'accueil, version courte avec un lien vers la page Tarifs. */
function PricingSection({ home = false }) {
	const p = t.pricing;
	const [yearly, setYearly] = useState(false);
	return /* @__PURE__ */ jsx("section", {
		id: "tarifs",
		className: `k-section${home ? " k-pricing-home" : ""}`,
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [
				home ? /* @__PURE__ */ jsx(SectionHead, {
					title: p.titleA,
					sub: p.titleB,
					link: {
						href: to("pricing"),
						label: p.compare
					}
				}) : /* @__PURE__ */ jsxs("div", {
					className: "k-billing reveal",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "k-switch",
						role: "group",
						"aria-label": `${p.monthly} / ${p.yearly}`,
						children: [/* @__PURE__ */ jsx("button", {
							"aria-pressed": !yearly,
							onClick: () => setYearly(false),
							children: p.monthly
						}), /* @__PURE__ */ jsx("button", {
							"aria-pressed": yearly,
							onClick: () => setYearly(true),
							children: p.yearly
						})]
					}), /* @__PURE__ */ jsx("span", { children: p.yearlyNote })]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "k-plans",
					children: p.plans.map((plan) => /* @__PURE__ */ jsxs("div", {
						className: `k-plan k-plan-${plan.tone} reveal`,
						children: [
							/* @__PURE__ */ jsx("h3", {
								className: "k-plan-name",
								children: plan.name
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "k-price-tag",
								children: [/* @__PURE__ */ jsx("b", { children: yearly ? plan.priceYear : plan.price }), (yearly ? plan.perYear : plan.per) && /* @__PURE__ */ jsx("span", { children: yearly ? plan.perYear : plan.per })]
							}),
							/* @__PURE__ */ jsx("ul", {
								className: "k-plan-list",
								children: (home ? plan.list.slice(0, 2) : plan.list).map((it) => /* @__PURE__ */ jsx("li", { children: it }, it))
							}),
							plan.tag && /* @__PURE__ */ jsx("p", {
								className: "k-plan-note",
								children: plan.tag
							}),
							/* @__PURE__ */ jsx("a", {
								className: `k-btn k-btn-lg ${plan.tone === "team" ? "k-btn-paper" : "k-btn-ink"}`,
								href: offerUrl(plan.tone, yearly),
								children: plan.cta
							})
						]
					}, plan.name))
				}),
				!home && /* @__PURE__ */ jsx("ol", {
					className: "k-paysteps reveal",
					"aria-label": p.stepsLabel,
					children: p.steps.map((st, i) => /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("b", { children: i + 1 }), st] }, st))
				}),
				/* @__PURE__ */ jsx("p", {
					className: "k-plans-foot reveal",
					children: p.foot
				})
			]
		})
	});
}
function RoadmapSection() {
	const r = t.roadmap;
	return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("section", {
		id: "feuille-de-route",
		className: "k-section k-section-tight",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "k-kicker reveal",
					children: r.kicker
				}),
				/* @__PURE__ */ jsx("h2", {
					className: "k-h2 reveal",
					children: r.title
				}),
				/* @__PURE__ */ jsx("div", {
					className: "k-roadmap",
					children: r.cols.map((col) => /* @__PURE__ */ jsxs("div", {
						className: `k-road ${col.color} reveal`,
						children: [/* @__PURE__ */ jsx("h3", { children: col.when }), /* @__PURE__ */ jsx("ul", { children: col.items.map((it) => /* @__PURE__ */ jsx("li", { children: it }, it)) })]
					}, col.when))
				}),
				/* @__PURE__ */ jsx("p", {
					className: "k-road-more reveal",
					children: /* @__PURE__ */ jsx("a", {
						href: to("news"),
						children: r.history
					})
				})
			]
		})
	}) });
}
function FaqSection() {
	return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("section", {
		id: "faq",
		className: "k-section k-section-tight",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap k-faq-wrap",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
				className: "k-kicker reveal",
				children: t.faq.kicker
			}), /* @__PURE__ */ jsx("h2", {
				className: "k-h2 reveal",
				children: t.faq.title
			})] }), /* @__PURE__ */ jsx("div", {
				className: "k-faq",
				children: t.faq.items.map((f) => /* @__PURE__ */ jsxs("details", {
					className: "reveal",
					children: [/* @__PURE__ */ jsx("summary", { children: f.q }), /* @__PURE__ */ jsx("p", { children: f.a })]
				}, f.q))
			})]
		})
	}) });
}
/** Appel final : une phrase, puis un très grand bouton noir pleine largeur. */
function FinalSection() {
	return /* @__PURE__ */ jsx("section", {
		className: "k-section k-final",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [
				/* @__PURE__ */ jsx(SectionHead, {
					title: t.final.title,
					sub: t.final.sub,
					link: {
						href: DEMO_URL,
						label: `${t.final.demo} →`
					}
				}),
				/* @__PURE__ */ jsx("a", {
					className: "k-bar reveal",
					href: APP_URL,
					children: t.final.try
				}),
				DISCORD_URL
			]
		})
	});
}
/** En-tête des pages secondaires. */
function PageHead({ kicker, title, lead }) {
	return /* @__PURE__ */ jsx("section", {
		className: "k-pagehead",
		children: /* @__PURE__ */ jsxs("div", {
			className: "k-wrap",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "k-kicker fade-in",
					children: kicker
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "k-display k-display-sm fade-in d1",
					children: title
				}),
				lead && /* @__PURE__ */ jsx("p", {
					className: "k-lead fade-in d2",
					children: lead
				})
			]
		})
	});
}
/**
* Inscription aux nouveautés par email. Le site peut seulement ajouter une adresse dans la table waitlist
* (jamais la lire). Une adresse déjà inscrite compte comme un succès.
*/
function WaitlistSection({ source }) {
	const [email, setEmail] = useState("");
	const [state, setState] = useState("idle");
	return null;
}
function HomePage() {
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(HeroSection, {}),
		/* @__PURE__ */ jsx(Marquee, {}),
		/* @__PURE__ */ jsx(ProductTabs, {}),
		/* @__PURE__ */ jsx(PricingSection, { home: true }),
		/* @__PURE__ */ jsx(StatementSection, {}),
		/* @__PURE__ */ jsx(CasesSection, {}),
		/* @__PURE__ */ jsx(FinalSection, {})
	] });
}
function FeaturesPage() {
	const p = t.pages.features;
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(PageHead, {
			kicker: p.kicker,
			title: p.title,
			lead: p.lead
		}),
		/* @__PURE__ */ jsx(ProductSection, {}),
		/* @__PURE__ */ jsx(MoreSection, {}),
		/* @__PURE__ */ jsx(IntegrationsSection, {}),
		/* @__PURE__ */ jsx(RoadmapSection, {}),
		/* @__PURE__ */ jsx(FinalSection, {})
	] });
}
function PricingPage() {
	const p = t.pages.pricing;
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(PageHead, {
			kicker: p.kicker,
			title: p.title,
			lead: p.lead
		}),
		/* @__PURE__ */ jsx(PricingSection, {}),
		/* @__PURE__ */ jsx(FaqSection, {}),
		/* @__PURE__ */ jsx(FinalSection, {})
	] });
}
function DownloadPage() {
	const p = t.pages.download;
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(PageHead, {
			kicker: p.kicker,
			title: p.title,
			lead: p.lead
		}),
		/* @__PURE__ */ jsx(DownloadSection, {}),
		/* @__PURE__ */ jsx(StepsSection, {}),
		/* @__PURE__ */ jsx(WaitlistSection, { source: "telecharger" }),
		/* @__PURE__ */ jsx(FinalSection, {})
	] });
}
function FaqPage() {
	const p = t.pages.faq;
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(PageHead, {
			kicker: p.kicker,
			title: p.title
		}),
		/* @__PURE__ */ jsx(FaqSection, {}),
		/* @__PURE__ */ jsx(FinalSection, {})
	] });
}
function AudiencePage() {
	const p = t.pages.audience;
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(PageHead, {
			kicker: p.kicker,
			title: p.title,
			lead: p.lead
		}),
		/* @__PURE__ */ jsx("section", {
			className: "k-section",
			children: /* @__PURE__ */ jsx("div", {
				className: "k-wrap k-aud",
				children: t.audiences.map((a, i) => /* @__PURE__ */ jsxs("article", {
					className: "k-aud-card reveal",
					children: [
						/* @__PURE__ */ jsx(AudShot, { i }),
						/* @__PURE__ */ jsx("p", {
							className: "k-kicker",
							children: a.who
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "k-h3",
							children: a.title
						}),
						/* @__PURE__ */ jsx("p", {
							className: "k-aud-story",
							children: a.story
						}),
						/* @__PURE__ */ jsx("ul", { children: a.points.map((pt) => /* @__PURE__ */ jsx("li", { children: pt }, pt)) })
					]
				}, a.who))
			})
		}),
		/* @__PURE__ */ jsx(FinalSection, {})
	] });
}
var TOOLS = [
	{
		key: "kollab",
		label: "Kollab"
	},
	{
		key: "trello",
		label: "Trello"
	},
	{
		key: "jira",
		label: "Jira"
	},
	{
		key: "notion",
		label: "Notion"
	},
	{
		key: "discord",
		label: "Discord"
	}
];
function Mark({ v }) {
	const c = t.compare;
	if (v === true) return /* @__PURE__ */ jsx("span", {
		className: "k-mk yes",
		"aria-label": c.yes,
		children: "✓"
	});
	if (v === "soon") return /* @__PURE__ */ jsx("span", {
		className: "k-mk soon",
		children: t.soon
	});
	if (v === "part") return /* @__PURE__ */ jsx("span", {
		className: "k-mk part",
		children: c.part
	});
	return /* @__PURE__ */ jsx("span", {
		className: "k-mk no",
		"aria-label": c.no,
		children: "–"
	});
}
function ComparePage() {
	const p = t.pages.compare;
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(PageHead, {
			kicker: p.kicker,
			title: p.title,
			lead: p.lead
		}),
		/* @__PURE__ */ jsx("section", {
			className: "k-section",
			children: /* @__PURE__ */ jsxs("div", {
				className: "k-wrap",
				children: [/* @__PURE__ */ jsx("div", {
					className: "k-compare reveal",
					children: /* @__PURE__ */ jsxs("table", { children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [/* @__PURE__ */ jsx("th", {
						scope: "col",
						children: t.compare.head
					}), TOOLS.map((x) => /* @__PURE__ */ jsx("th", {
						scope: "col",
						className: x.key === "kollab" ? "me" : void 0,
						children: x.label
					}, x.key))] }) }), /* @__PURE__ */ jsx("tbody", { children: t.compare.rows.map((feature, n) => /* @__PURE__ */ jsxs("tr", { children: [/* @__PURE__ */ jsx("th", {
						scope: "row",
						children: feature
					}), TOOLS.map((x) => /* @__PURE__ */ jsx("td", {
						className: x.key === "kollab" ? "me" : void 0,
						children: /* @__PURE__ */ jsx(Mark, { v: COMPARE_CELLS[n][x.key] })
					}, x.key))] }, feature)) })] })
				}), /* @__PURE__ */ jsx("p", {
					className: "k-note reveal",
					children: t.compare.note
				})]
			})
		}),
		/* @__PURE__ */ jsx(FinalSection, {})
	] });
}
function News() {
	const releases = changelog_default.map((r) => LANG === "en" && CHANGELOG_EN[r.version] ? {
		...r,
		...CHANGELOG_EN[r.version]
	} : r);
	const fmt = (d) => (/* @__PURE__ */ new Date(`${d}T12:00:00`)).toLocaleDateString(t.news.locale, {
		day: "numeric",
		month: "long",
		year: "numeric"
	});
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsxs("div", {
		className: "k-wrap k-news",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "k-kicker",
				children: t.news.kicker
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "k-display k-display-sm",
				children: t.news.title
			}),
			/* @__PURE__ */ jsx("ol", {
				className: "k-releases",
				children: releases.map((r) => /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("div", {
					className: "k-rel-meta",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "k-rel-v",
						children: ["v", r.version]
					}), /* @__PURE__ */ jsx("time", {
						dateTime: r.date,
						children: fmt(r.date)
					})]
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", { children: r.title }), /* @__PURE__ */ jsx("ul", { children: r.items.map((it) => /* @__PURE__ */ jsx("li", { children: it }, it)) })] })] }, r.version))
			}),
			/* @__PURE__ */ jsx("p", {
				className: "k-road-more",
				children: /* @__PURE__ */ jsx("a", {
					href: `${to("features")}#feuille-de-route`,
					children: t.news.next
				})
			})
		]
	}), /* @__PURE__ */ jsx(WaitlistSection, { source: "nouveautes" })] });
}
/** Pages du site, par clé. */
var PAGES = {
	home: () => /* @__PURE__ */ jsx(HomePage, {}),
	features: () => /* @__PURE__ */ jsx(FeaturesPage, {}),
	audience: () => /* @__PURE__ */ jsx(AudiencePage, {}),
	compare: () => /* @__PURE__ */ jsx(ComparePage, {}),
	pricing: () => /* @__PURE__ */ jsx(PricingPage, {}),
	download: () => /* @__PURE__ */ jsx(DownloadPage, {}),
	news: () => /* @__PURE__ */ jsx(News, {}),
	faq: () => /* @__PURE__ */ jsx(FaqPage, {})
};
var SEO = seo_default.pages;
function Site() {
	const legal = findLegal(PATH);
	const key = matchRoute(PATH)?.key ?? "home";
	useReveal();
	useEffect(() => {
		inject({ mode: "production" });
	}, []);
	useEffect(() => {
		const meta = SEO[legal ? legal.doc.path : ROUTES[key][LANG]] ?? SEO["/"];
		document.title = meta.title;
		document.documentElement.lang = LANG;
		document.querySelector("meta[name=\"description\"]")?.setAttribute("content", meta.description);
	}, [key, legal]);
	return /* @__PURE__ */ jsxs("div", {
		className: "site",
		children: [
			FOUNDER_OPEN && /* @__PURE__ */ jsx(Promo, {}),
			/* @__PURE__ */ jsx(Header, { current: legal ? null : key }),
			legal ? /* @__PURE__ */ jsx("main", { children: /* @__PURE__ */ jsx(LegalPage, {
				doc: legal.doc,
				lang: legal.lang
			}) }) : PAGES[key](),
			/* @__PURE__ */ jsx(Footer, {})
		]
	});
}
// src/site/ssr.tsx
function render() {
	return renderToString(/* @__PURE__ */ jsx(Suspense, {
		fallback: null,
		children: /* @__PURE__ */ jsx(Site, {})
	}));
}
export { render };
