// Songo - Multijoueur AJAX
var PHP = 'game.php';
var monRole = null;

// Choisir son rôle et afficher le jeu
function choisir(role) {
    monRole = role;
    document.getElementById('choix').style.display = 'none';
    document.getElementById('jeu').style.display = 'block';
    document.getElementById('role-info').textContent = 'Vous jouez : Joueur ' + role;
    setInterval(poll, 1000); // Synchronisation toutes les secondes
    poll();
}

// Fonctions de déplacement sur le plateau circulaire
function suiv(i) { return i<6?i+1:i===6?13:i>7?i-1:0; }
function prec(i) { return i>0&&i<=6?i-1:i===0?7:i<13?i+1:6; }
function monCamp(j,i) { return j==='Nord'?i<=6:i>=7; }
function campVide(p,j) { var d=j==='Nord'?0:7; for(var i=d;i<d+7;i++) if(p[i]>0) return false; return true; }
function nourrit(p,j,idx) { var n=p[idx],c=idx; if(n>13) return true; for(var i=0;i<n;i++){c=suiv(c);if(!monCamp(j,c))return true;} return false; }
function aCapture(p,j,idx) { var t=p.slice(),n=t[idx];t[idx]=0;var c=idx;while(n>0){c=suiv(c);t[c]++;n--;}return !monCamp(j,c)&&t[c]>=2&&t[c]<=4; }

// Vérification de la validité d'un coup
function valide(p,j,idx) {
    if(!monCamp(j,idx)||p[idx]===0) return false;
    var adv=j==='Nord'?'Sud':'Nord', n=p[idx], d=j==='Nord'?0:7;
    if(campVide(p,adv)){if(!nourrit(p,j,idx))return false;for(var i=d;i<d+7;i++)if(p[i]>n&&nourrit(p,j,i))return false;}
    if(j==='Nord'&&idx===6&&n===1)return false;
    if(j==='Sud'&&idx===7&&n===1)return false;
    if(j==='Nord'&&idx===6&&n===2)return aCapture(p,j,idx);
    if(j==='Sud'&&idx===7&&n===2)return aCapture(p,j,idx);
    return true;
}

// Clic sur une case : récupère l'état, joue le coup, envoie au serveur
function jouer(idx) {
    fetch(PHP+'?action=get').then(r=>r.json()).then(function(st) {
        if(st.fini||st.tour!==monRole||!valide(st.plateau,monRole,idx)){afficher(st);return;}
        var p=st.plateau,sc=st.score,j=monRole,n=p[idx],c=idx;p[idx]=0;
        // Distribution
        if(n<=13){while(n>0){c=suiv(c);p[c]++;n--;}}
        else{for(var i=0;i<13;i++){c=suiv(c);p[c]++;}var r=n-13;if(r===1){sc[j]++;}else{var adv=j==='Nord'?'Sud':'Nord',oc=adv==='Nord'?0:13;while(r>0){p[oc]++;c=oc;if(adv==='Nord')oc=oc===6?0:oc+1;else oc=oc===7?13:oc-1;r--;}}}
        // Captures
        if(!monCamp(j,c)&&p[c]>=2&&p[c]<=4){var pr=[],cur=c;while(!monCamp(j,cur)&&p[cur]>=2&&p[cur]<=4){pr.push(cur);cur=prec(cur);}var aD=j==='Nord'?7:0,vide=true;for(var i=aD;i<aD+7;i++)if(pr.indexOf(i)===-1&&p[i]>0)vide=false;var bad=(j==='Sud'&&pr.length===1&&pr[0]===0)||(j==='Nord'&&pr.length===1&&pr[0]===13);if(!vide&&!bad){var tot=0;for(var i=0;i<pr.length;i++){tot+=p[pr[i]];p[pr[i]]=0;}sc[j]+=tot;}}
        // Fin de partie
        var f=false,m='Tour : '+(j==='Sud'?'Nord':'Sud');
        if(sc.Sud>=40){f=true;m='Sud gagne !';}else if(sc.Nord>=40){f=true;m='Nord gagne !';}else if(campVide(p,'Nord')&&campVide(p,'Sud')){f=true;m=sc.Sud>sc.Nord?'Sud gagne !':sc.Nord>sc.Sud?'Nord gagne !':'Nul !';}
        var newSt={plateau:p,score:sc,tour:j==='Sud'?'Nord':'Sud',fini:f,msg:m};
        fetch(PHP+'?action=save',{method:'POST',body:JSON.stringify(newSt)}).then(function(){afficher(newSt);});
    });
}

// Mise à jour de l'affichage
function afficher(st) {
    if(!st||!st.plateau) return;
    for(var i=0;i<14;i++){var id=i<=6?'n'+i:'s'+(i-7);document.getElementById(id).textContent=st.plateau[i];}
    document.getElementById('grenier-nord').textContent=st.score.Nord;
    document.getElementById('grenier-sud').textContent=st.score.Sud;
    document.getElementById('msg').textContent=st.msg||(st.fini?'Fin !':'Tour : '+st.tour);
    // Griser les cases adverses ou si pas son tour
    document.querySelectorAll('.case').forEach(function(el){el.style.opacity=st.fini||st.tour!==monRole?'0.4':'1';});
    if(st.tour===monRole&&!st.fini)document.querySelectorAll('.case.'+monRole.toLowerCase()).forEach(function(el){el.style.opacity='1';});
}

function poll() { fetch(PHP+'?action=get').then(function(r){return r.json();}).then(afficher); }
function recommencer() { fetch(PHP+'?action=reset').then(function(r){return r.json();}).then(afficher); }
