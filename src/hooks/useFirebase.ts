import { useState, useEffect } from 'react';
import { db, auth, collection, doc, onSnapshot, query, orderBy, setDoc, handleFirestoreError, OperationType } from '../firebase';
import { Product, SiteConfig } from '../types';
import { PRODUCTS as initialProducts } from '../constants';

export function useFirebase() {
  const [products, setProducts] = useState<Product[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch Products
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubProducts = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        // Only seed if user is the admin
        if (auth.currentUser?.email === 'rajotmondal32@gmail.com') {
          const seedData = async () => {
            try {
              await Promise.all(initialProducts.map(async (p) => {
                const id = p.id.toString();
                await setDoc(doc(db, 'products', id), {
                  ...p,
                  id,
                  createdAt: new Date().toISOString()
                });
              }));
            } catch (err) {
              console.error("Seeding failed:", err);
            }
          };
          seedData();
        }
        // Fallback to initial products for display if DB is empty
        setProducts(initialProducts);
      } else {
        const p = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Product))
          .filter(product => product.name && product.image && product.price !== undefined && product.category); // Filter out invalid products
        setProducts(p);
      }
      setLoading(false);
    }, (err) => {
      console.error("Products fetch error:", err);
      setLoading(false);
      handleFirestoreError(err, OperationType.LIST, 'products');
    });

    // Fetch Site Config
    const unsubConfig = onSnapshot(doc(db, 'config', 'site'), (docSnap) => {
      if (!docSnap.exists()) {
        const initialConfig: SiteConfig = {
          heroTitle: "The Art of Modern Smoking",
          heroSubtitle: "Handcrafted pipes, precision grinders, and complete rolling kits. Premium accessories for the modern connoisseur.",
          heroBadge: "Established 2026",
          newsletterTitle: "The Inner Circle",
          newsletterSubtitle: "Join for exclusive drops, smoking tips, and 15% off your first order."
        };
        // Only seed if user is the admin
        if (auth.currentUser?.email === 'rajotmondal32@gmail.com') {
          setDoc(doc(db, 'config', 'site'), initialConfig).catch(err => console.error("Config seeding failed:", err));
        }
        setSiteConfig(initialConfig);
      } else {
        setSiteConfig(docSnap.data() as SiteConfig);
      }
    }, (err) => {
      console.error("Config fetch error:", err);
      handleFirestoreError(err, OperationType.GET, 'config/site');
    });

    return () => {
      unsubProducts();
      unsubConfig();
    };
  }, []);

  return { products, siteConfig, loading };
}
