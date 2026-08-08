//  IMPORTY 
import { db, auth } from './firebase-config.js';
import { 
    collection, 
    query, 
    where, 
    onSnapshot, 
    doc, 
    updateDoc, 
    orderBy, 
    addDoc, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

// 2. ELEMENTY INTERFEJSU 
const ordersContainer = document.querySelector('#orders-container'); 
const logoutBtn = document.getElementById('logout-btn');
const testBtn = document.getElementById('test-order');

// 3. SPRAWDZANIE LOGOWANIA
onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = 'index.html'; // Powrót do logowania
    }
});

// 4. WYŚWIETLANIE ZAMÓWIEŃ W CZASIE RZECZYWISTYM 
if (ordersContainer) {
    const q = query(
        collection(db, "zamowienia"), 
        where("status", "==", "nowe"),
        orderBy("timestamp", "asc")
    );

    onSnapshot(q, (snapshot) => {
        ordersContainer.innerHTML = ''; 

        if (snapshot.empty) {
            ordersContainer.innerHTML = '<p style="color:white; text-align:center; grid-column: 1/-1; padding-top: 20px;">Brak nowych zamówień...</p>';
            return;
        }

        snapshot.forEach((orderDoc) => {
            const d = orderDoc.data();
            const id = orderDoc.id;

            const sourceClass = d.source ? d.source.toLowerCase().replace('.', '') : 'pos';

            const article = document.createElement('article');
            article.className = `order-card ${sourceClass}`;

            article.innerHTML = `
                <div class="order-source">${d.source || 'TERMINAL'}</div>
                <div class="order-id-badge">NR ${d.numer || '--'}</div>
                
                <div class="order-content">
                    <div class="order-meta">
                        <span class="order-time">${d.godzina || ''}</span>
                        <span class="order-db-id">ID: #${id.slice(0, 5)}</span>
                    </div>
                    <ul class="items-list">
                        <li style="list-style:none; font-size: 1.2rem; font-weight: bold;">
                            ${d.tresc || 'Brak treści zamówienia'}
                        </li>
                    </ul>
                    ${d.notatka ? `<div class="customer-note"><strong>NOTATKA:</strong> ${d.notatka}</div>` : ''}
                </div>

                <div class="order-footer">
                    <div class="delivery-info">
                        <p><strong>Adres:</strong> ${d.adres || 'Odbiór własny'}</p>
                        <p class="payment-status ${d.platnosc_typ || 'cash'}">${d.platnosc_status || 'GOTÓWKA'}</p>
                    </div>
                    <div class="price">${d.cena || '0.00'} zł</div>
                </div>
                <button class="btn-done" data-id="${id}">GOTOWE</button>
            `;

            ordersContainer.appendChild(article);
        });
    }, (error) => {
        console.error("Błąd bazy danych (Firestore):", error);
    });
}

// 5. OBSŁUGA PRZYCISKU "GOTOWE" 
if (ordersContainer) {
    ordersContainer.addEventListener('click', async (e) => {
        if (e.target.classList.contains('btn-done')) {
            const id = e.target.getAttribute('data-id');
            const orderRef = doc(db, "zamowienia", id);
            
            try {
                await updateDoc(orderRef, { status: "gotowe" });
            } catch (err) {
                console.error("Błąd przy aktualizacji statusu:", err);
            }
        }
    });
}

//  6. PRZYCISK TESTOWY zfukcje spradzanie czy wszytko działa prawidłowo z reszta
if (testBtn) {
    testBtn.addEventListener('click', async () => {
        try {
            await addDoc(collection(db, "zamowienia"), {
                numer: Math.floor(Math.random() * 90) + 10,
                source: "Pyszne.pl",
                tresc: "1x Pizza Pepperoni, 1x Cola",
                adres: "ul. Testowa 123",
                cena: "54.00",
                platnosc_typ: "online",
                platnosc_status: "OPŁACONE ONLINE",
                godzina: new Date().getHours() + ":" + String(new Date().getMinutes()).padStart(2, '0'),
                status: "nowe",
                timestamp: serverTimestamp()
            });
            console.log("✅ Testowe zamówienie dodane!");
        } catch (error) {
            console.error("Błąd przy dodawaniu testu:", error);
        }
    });
}

// 7. WYLOGOWANIE 
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        signOut(auth).then(() => {
            window.location.href = 'index.html';
        });
    });
}