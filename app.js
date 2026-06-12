var p = Array(14).fill(5), sc = { Nord: 0, Sud: 0 }, tour = 'Sud', fini = false;

function suiv(i) { return i < 6 ? i + 1 : i === 6 ? 13 : i > 7 ? i - 1 : 0; }
function prec(i) { return i > 0 && i <= 6 ? i - 1 : i === 0 ? 7 : i < 13 ? i + 1 : 6; }
function monCamp(j, i) { return j === 'Nord' ? i <= 6 : i >= 7; }
function campVide(j) { var d = j === 'Nord' ? 0 : 7; for (var i = d; i < d + 7; i++) if (p[i] > 0) return false; return true; }
function nourrit(j, idx) { var n = p[idx], c = idx; if (n > 13) return true; for (var i = 0; i < n; i++) { c = suiv(c); if (!monCamp(j, c)) return true; } return false; }
function aCapture(j, idx) { var t = p.slice(), n = t[idx]; t[idx] = 0; var c = idx; while (n > 0) { c = suiv(c); t[c]++; n--; } return !monCamp(j, c) && t[c] >= 2 && t[c] <= 4; }
function valide(j, idx) {
    if (!monCamp(j, idx) || p[idx] === 0) return false;
    var adv = j === 'Nord' ? 'Sud' : 'Nord', n = p[idx], d = j === 'Nord' ? 0 : 7;
    if (campVide(adv)) { if (!nourrit(j, idx)) return false; for (var i = d; i < d + 7; i++) if (p[i] > n && nourrit(j, i)) return false; }
    if (j === 'Nord' && idx === 6 && n === 1) return false;
    if (j === 'Sud' && idx === 7 && n === 1) return false;
    if (j === 'Nord' && idx === 6 && n === 2) return aCapture(j, idx);
    if (j === 'Sud' && idx === 7 && n === 2) return aCapture(j, idx);
    return true;
}
function jouer(idx) {
    if (fini || !valide(tour, idx)) { msg("Coup interdit !"); return; }
    var n = p[idx], c = idx; p[idx] = 0;
    if (n <= 13) { while (n > 0) { c = suiv(c); p[c]++; n--; } }
    else { for (var i = 0; i < 13; i++) { c = suiv(c); p[c]++; } var r = n - 13; if (r === 1) { sc[tour]++; } else { var adv = tour === 'Nord' ? 'Sud' : 'Nord', oc = adv === 'Nord' ? 0 : 13; while (r > 0) { p[oc]++; c = oc; if (adv === 'Nord') oc = oc === 6 ? 0 : oc + 1; else oc = oc === 7 ? 13 : oc - 1; r--; } } }
    if (!monCamp(tour, c) && p[c] >= 2 && p[c] <= 4) { var pr = [], cur = c; while (!monCamp(tour, cur) && p[cur] >= 2 && p[cur] <= 4) { pr.push(cur); cur = prec(cur); } var aD = tour === 'Nord' ? 7 : 0, vide = true; for (var i = aD; i < aD + 7; i++)if (pr.indexOf(i) === -1 && p[i] > 0) vide = false; var bad = (tour === 'Sud' && pr.length === 1 && pr[0] === 0) || (tour === 'Nord' && pr.length === 1 && pr[0] === 13); if (!vide && !bad) { var tot = 0; for (var i = 0; i < pr.length; i++) { tot += p[pr[i]]; p[pr[i]] = 0; } sc[tour] += tot; } }
    if (sc.Sud >= 40 || sc.Nord >= 40 || (campVide('Nord') && campVide('Sud'))) { fini = true; msg(sc.Sud > sc.Nord ? "Sud gagne !" : sc.Nord > sc.Sud ? "Nord gagne !" : "Nul !"); }
    else { tour = tour === 'Sud' ? 'Nord' : 'Sud'; msg("Tour : Joueur " + tour); }
    afficher();
}
function afficher() { for (var i = 0; i < 14; i++) { var id = i <= 6 ? 'n' + i : 's' + (i - 7); document.getElementById(id).textContent = p[i]; } document.getElementById('grenier-nord').textContent = sc.Nord; document.getElementById('grenier-sud').textContent = sc.Sud; }
function msg(m) { document.getElementById('msg').textContent = m; }
function recommencer() { p = Array(14).fill(5); sc = { Nord: 0, Sud: 0 }; tour = 'Sud'; fini = false; afficher(); msg("Nouvelle partie ! Joueur Sud commence."); }
window.onload = recommencer;
