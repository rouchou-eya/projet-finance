let effets = [];

function chargerExemple() {
    effets = [
        { ref: "Traite #101 — Sté Atlas", nominal: 4500, echeance: "2026-04-29" },
        { ref: "Billet #204 — Maison Nord", nominal: 3200, echeance: "2026-05-19" },
        { ref: "Traite #109 — SARL Azur", nominal: 6800, echeance: "2026-06-13" }
    ];
    recalculer();
}

function formatDT(montant) {
    return montant.toLocaleString("fr-FR", {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3
    }) + " DT";
}

function calculerJours(dateRemiseStr, dateEcheanceStr, joursBanque) {
    const d1 = new Date(dateRemiseStr + "T00:00:00");
    const d2 = new Date(dateEcheanceStr + "T00:00:00");
    if (isNaN(d1) || isNaN(d2) || d2 <= d1) return 0;

    const diffMs = d2 - d1;
    const joursExacts = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return joursExacts + joursBanque;
}

function ajouterEffet() {
    const refInput = document.getElementById("refEffet").value.trim();
    const nominal = parseFloat(document.getElementById("nominalEffet").value);
    const echeance = document.getElementById("echeanceEffet").value;
    const dateRemise = document.getElementById("dateRemise").value;

    if (isNaN(nominal) || nominal <= 0 || !echeance) {
        alert("Veuillez saisir une valeur nominale positive et une date d'échéance.");
        return;
    }

    if (new Date(echeance) <= new Date(dateRemise)) {
        alert("La date d'échéance doit être postérieure à la date de remise.");
        return;
    }

    const ref = refInput || `Effet #${effets.length + 1}`;
    effets.push({ ref, nominal, echeance });

    document.getElementById("refEffet").value = "";
    document.getElementById("nominalEffet").value = "";
    recalculer();
}

function supprimerEffet(index) {
    effets.splice(index, 1);
    recalculer();
}

function toggleFormules() {
    document.getElementById("formulesPanel").classList.toggle("hidden");
}

function recalculer() {
    const dateRemise = document.getElementById("dateRemise").value;
    const tauxEscompte = (parseFloat(document.getElementById("tauxEscompte").value) || 0) / 100;
    const tauxEndos = (parseFloat(document.getElementById("tauxEndos").value) || 0) / 100;
    const commFixeUnitaire = parseFloat(document.getElementById("commFixe").value) || 0;
    const joursBanque = parseInt(document.getElementById("joursBanque").value, 10) || 0;
    const tauxTva = (parseFloat(document.getElementById("tauxTva").value) || 0) / 100;

    const tbody = document.getElementById("tbodyEffets");
    tbody.innerHTML = "";

    let totalNominal = 0;
    let totalEscompte = 0;
    let totalEndos = 0;

    effets.forEach((effet, idx) => {
        const n = calculerJours(dateRemise, effet.echeance, joursBanque);
        // Formule de l'escompte commercial : E = (V * t * n) / 360
        const escompte = (effet.nominal * tauxEscompte * n) / 360;
        // Commission d'endos : C_endos = (V * t_endos * n) / 360
        const endos = (effet.nominal * tauxEndos * n) / 360;

        totalNominal += effet.nominal;
        totalEscompte += escompte;
        totalEndos += endos;

        tbody.innerHTML += `
            <tr>
                <td><strong>${effet.ref}</strong></td>
                <td>${effet.echeance}</td>
                <td>${n} j</td>
                <td>${formatDT(effet.nominal)}</td>
                <td>${formatDT(escompte)}</td>
                <td>${formatDT(endos)}</td>
                <td><button type="button" class="btn-del" onclick="supprimerEffet(${idx})">Retirer</button></td>
            </tr>
        `;
    });

    if (effets.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#5a6578; font-style:italic;">Aucun effet dans le bordereau.</td></tr>`;
    }

    const totalCommFixe = effets.length * commFixeUnitaire;
    // En pratique bancaire tunisienne, la TVA (19%) s'applique sur les commissions (endos + fixe)
    const baseTaxable = totalEndos + totalCommFixe;
    const tva = baseTaxable * tauxTva;

    const agioTotal = totalEscompte + baseTaxable + tva;
    const valeurNette = totalNominal - agioTotal;

    // Mise à jour du bandeau supérieur
    document.getElementById("resNominal").textContent = formatDT(totalNominal);
    document.getElementById("resEscompte").textContent = formatDT(totalEscompte);
    document.getElementById("resCommissions").textContent = formatDT(baseTaxable + tva);
    document.getElementById("resAgio").textContent = formatDT(agioTotal);
    document.getElementById("resNet").textContent = formatDT(valeurNette);

    // Mise à jour du décompte détaillé
    document.getElementById("detEscompte").textContent = formatDT(totalEscompte);
    document.getElementById("detEndos").textContent = formatDT(totalEndos);
    document.getElementById("nbEffetsLabel").textContent = effets.length;
    document.getElementById("detFixe").textContent = formatDT(totalCommFixe);
    document.getElementById("detTva").textContent = formatDT(tva);
    document.getElementById("detAgio").textContent = formatDT(agioTotal);
}

window.onload = chargerExemple;
