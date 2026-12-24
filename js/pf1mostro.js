// PF1Mostro (versione Web): file, download, condivisione, appunti e localStorage, chiamati da PiattaformaWeb.
window.pf1mostro = {
    // Sceglie un file con l'estensione data; restituisce { nome, dati (base64) } o null se si annulla
    scegliFile: function (estensione) {
        return new Promise(function (risolvi) {
            var input = document.createElement("input");
            input.type = "file";
            input.accept = estensione;
            input.style.display = "none";
            var finito = false;
            function fine(v) { if (!finito) { finito = true; input.remove(); risolvi(v); } }
            input.addEventListener("cancel", function () { fine(null); });
            input.addEventListener("change", function () {
                var f = input.files && input.files[0];
                if (!f) { fine(null); return; }
                var r = new FileReader();
                r.onload = function () { fine({ nome: f.name, dati: String(r.result).split(",")[1] || "" }); };
                r.onerror = function () { fine(null); };
                r.readAsDataURL(f);
            });
            document.body.appendChild(input);
            input.click();
        });
    },

    _blob: function (dati, mime) {
        var b = atob(dati), a = new Uint8Array(b.length);
        for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
        return new Blob([a], { type: mime });
    },

    scarica: function (nome, dati, mime) {
        var url = URL.createObjectURL(pf1mostro._blob(dati, mime));
        var a = document.createElement("a");
        a.href = url;
        a.download = nome;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    },

    // Condivisione del browser (soprattutto telefoni); dove non c'è, scarica il file
    condividi: async function (nome, dati, mime, titolo) {
        var file = new File([pf1mostro._blob(dati, mime)], nome, { type: mime });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title: titolo }); return; }
            catch (e) { if (e && e.name === "AbortError") return; }
        }
        pf1mostro.scarica(nome, dati, mime);
    },

    copia: async function (testo) {
        if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(testo); return; }
        // Pagina non sicura (http non locale): vecchio metodo
        var t = document.createElement("textarea");
        t.value = testo;
        t.style.position = "fixed";
        t.style.opacity = "0";
        document.body.appendChild(t);
        t.select();
        document.execCommand("copy");
        t.remove();
    },

    chiavi: function (prefisso) {
        var r = [];
        for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && k.indexOf(prefisso) === 0) r.push(k);
        }
        return r;
    },

    leggiTutti: function (prefisso) {
        return pf1mostro.chiavi(prefisso).map(function (k) {
            var v = {};
            try { v = JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { }
            return { chiave: k, dati: v.dati || "", data: v.data || 0 };
        });
    },

    scrivi: function (chiave, dati, data) {
        localStorage.setItem(chiave, JSON.stringify({ dati: dati, data: data }));
    },

    togli: function (chiave) { localStorage.removeItem(chiave); }
};
