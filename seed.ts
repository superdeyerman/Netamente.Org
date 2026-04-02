import { db, collection, addDoc, getDocs, Timestamp, query, where, handleFirestoreError, OperationType } from './src/firebase';

const initialCourses = [
  {
    title: "Emprendimiento desde Cero",
    description: "Aprende a validar tu idea, encontrar tus primeros clientes y estructurar tu negocio sin complicaciones.",
    category: "Emprendimiento",
    isPremium: false,
    thumbnail: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80"
  },
  {
    title: "Ventas y Persuasión",
    description: "El arte de cerrar tratos. Técnicas psicológicas para vender más y mejor en cualquier industria.",
    category: "Ventas",
    isPremium: true,
    thumbnail: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&q=80"
  },
  {
    title: "Administración para Pymes",
    description: "Controla tus finanzas, gestiona tu inventario y optimiza tus procesos diarios.",
    category: "Negocios",
    isPremium: false,
    thumbnail: "https://images.unsplash.com/photo-1454165833764-96a69547bbd1?w=800&q=80"
  }
];

const initialTasks = [
  {
    title: "Habla con 5 clientes potenciales",
    description: "Pregúntales qué problemas tienen y cómo podrías ayudarlos.",
    points: 150,
    type: "business"
  },
  {
    title: "Define tu Propuesta de Valor",
    description: "Escribe en una frase por qué alguien debería comprarte a ti y no a la competencia.",
    points: 100,
    type: "business"
  },
  {
    title: "15 minutos de lectura práctica",
    description: "Lee algo que puedas aplicar hoy mismo en tu vida o negocio.",
    points: 50,
    type: "personal"
  },
  {
    title: "Publica tu producto en 3 grupos",
    description: "Muestra lo que haces a nuevas audiencias.",
    points: 80,
    type: "business"
  }
];

const initialFairs = [
  {
    name: "Feria Emprendedores Providencia",
    location: "Parque Bustamante, Providencia",
    days: "Sábados y Domingos",
    productType: "Artesanía y Diseño",
    contact: "+56 9 1234 5678"
  },
  {
    name: "Mercado Campesino Maipú",
    location: "Plaza de Maipú",
    days: "Viernes",
    productType: "Alimentos y Gourmet",
    contact: "contacto@maipu.cl"
  },
  {
    name: "Expo Pyme Santiago Centro",
    location: "Paseo Ahumada",
    days: "Primer Lunes de cada mes",
    productType: "Servicios y Tecnología",
    contact: "info@santiagocentro.cl"
  }
];

export async function seedData() {
  try {
    // Seed Courses
    const coursePath = 'courses';
    const courseSnapshot = await getDocs(collection(db, coursePath));
    if (courseSnapshot.empty) {
      console.log("Seeding courses...");
      for (const course of initialCourses) {
        await addDoc(collection(db, coursePath), course);
      }
    }

    // Seed Tasks
    const taskPath = 'dailyTasks';
    const taskSnapshot = await getDocs(collection(db, taskPath));
    if (taskSnapshot.empty) {
      console.log("Seeding tasks...");
      for (const task of initialTasks) {
        await addDoc(collection(db, taskPath), task);
      }
    }

    // Seed Fairs
    const fairPath = 'fairs';
    const fairSnapshot = await getDocs(collection(db, fairPath));
    if (fairSnapshot.empty) {
      console.log("Seeding fairs...");
      for (const fair of initialFairs) {
        await addDoc(collection(db, fairPath), fair);
      }
    }

    // Seed Businesses
    const businessPath = 'businesses';
    const businessSnapshot = await getDocs(collection(db, businessPath));
    if (businessSnapshot.empty) {
      console.log("Seeding businesses...");
      const businesses = [
        {
          name: 'Café de la Esquina',
          description: 'Café de especialidad y pastelería artesanal en el corazón de la ciudad.',
          category: 'Alimentación',
          location: 'Providencia',
          contact: '+56 9 1111 2222',
          timeActive: '2 años',
          ownerUid: 'admin-uid',
          reputation: 4.8,
          level: 3,
          createdAt: new Date().toISOString()
        },
        {
          name: 'Taller de Cuero Urbano',
          description: 'Accesorios de cuero hechos a mano con técnicas tradicionales.',
          category: 'Artesanía',
          location: 'Santiago Centro',
          contact: '+56 9 3333 4444',
          timeActive: '1 año',
          ownerUid: 'admin-uid',
          reputation: 4.9,
          level: 4,
          createdAt: new Date().toISOString()
        }
      ];

      for (const b of businesses) {
        const bRef = await addDoc(collection(db, businessPath), b);
        
        // Add some products for each business
        await addDoc(collection(db, `businesses/${bRef.id}/products`), {
          name: 'Café Latte',
          description: 'Café con leche cremosa y un toque de arte latte.',
          price: 3500,
          type: 'product',
          createdAt: new Date().toISOString()
        });

        await addDoc(collection(db, `businesses/${bRef.id}/reviews`), {
          authorUid: 'admin-uid',
          rating: 5,
          comment: 'Excelente calidad y atención.',
          createdAt: new Date().toISOString()
        });
      }
    }
    
    // Seed Public Spaces
    const spacePath = 'public_spaces';
    const spaceSnapshot = await getDocs(collection(db, spacePath));
    if (spaceSnapshot.empty) {
      console.log("Seeding public spaces...");
      const spaces = [
        { name: "Plaza de Armas", location: "Santiago Centro", type: "Plaza", lat: -33.4372, lng: -70.6506 },
        { name: "Parque Forestal", location: "Santiago", type: "Parque", lat: -33.4358, lng: -70.6408 },
        { name: "Biblioteca Nacional", location: "Alameda", type: "Cultura", lat: -33.4429, lng: -70.6464 }
      ];
      for (const s of spaces) {
        await addDoc(collection(db, spacePath), s);
      }
    }

    // Seed Tickets (for admin to see)
    const ticketPath = 'tickets';
    const ticketSnapshot = await getDocs(collection(db, ticketPath));
    if (ticketSnapshot.empty) {
      console.log("Seeding tickets...");
      await addDoc(collection(db, ticketPath), {
        userId: 'admin-uid',
        subject: 'Problema con el Marketplace',
        description: 'No puedo subir fotos de mis productos.',
        status: 'open',
        priority: 'high',
        createdAt: Timestamp.now()
      });
    }

    // Seed Projects
    const projectPath = 'projects';
    const projectSnapshot = await getDocs(collection(db, projectPath));
    if (projectSnapshot.empty) {
      console.log("Seeding projects...");
      const projects = [
        {
          title: 'Diseño de Logotipo para Restaurante',
          description: 'Buscamos un diseñador para crear la identidad visual de un nuevo restaurante de comida orgánica. Se requiere manual de marca básico.',
          budget: 250,
          category: 'Diseño',
          clientUid: 'admin-uid',
          clientName: 'Eco-Eats S.A.',
          status: 'open',
          createdAt: Timestamp.now()
        },
        {
          title: 'Campaña de Marketing Digital',
          description: 'Necesitamos optimizar nuestras redes sociales y crear una campaña de anuncios en Meta para aumentar las ventas de nuestra tienda online.',
          budget: 500,
          category: 'Marketing',
          clientUid: 'admin-uid',
          clientName: 'Moda Urbana',
          status: 'open',
          createdAt: Timestamp.now()
        },
        {
          title: 'Desarrollo de Landing Page',
          description: 'Creación de una página de aterrizaje para captación de leads para un servicio de consultoría financiera.',
          budget: 400,
          category: 'Desarrollo',
          clientUid: 'admin-uid',
          clientName: 'Finanzas Claros',
          status: 'open',
          createdAt: Timestamp.now()
        }
      ];
      for (const p of projects) {
        await addDoc(collection(db, projectPath), p);
      }
    }
    
    console.log("Seeding complete!");
  } catch (error) {
    console.error("Error during seeding:", error);
    // Note: We don't use handleFirestoreError here because seeding might fail due to permissions
    // if the user is not an admin, and we don't want to crash the app for regular users.
  }
}
