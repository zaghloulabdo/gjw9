const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/linkedin';
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// Person Schema (from LinkedIn scraper)
const personSchema = new mongoose.Schema({}, { strict: false, collection: 'persons' });
const Person = mongoose.model('Person', personSchema);

// Helper functions for data analysis
function extractPromoFromEducation(educations) {
  if (!educations || educations.length === 0) return null;
  
  // Look for EMSI in education
  for (const edu of educations) {
    if (edu.institution_name && 
        edu.institution_name.toLowerCase().includes('emsi') &&
        edu.institution_name.toLowerCase().includes('marocaine')) {
      // Try to extract year from description or dates
      if (edu.description) {
        const yearMatch = edu.description.match(/\b(20\d{2})\b/);
        if (yearMatch) return yearMatch[1];
      }
      if (edu.to_date) {
        const yearMatch = edu.to_date.match(/\b(20\d{2})\b/);
        if (yearMatch) return yearMatch[1];
      }
    }
  }
  return null;
}

function isCurrentlyWorking(experiences) {
  if (!experiences || experiences.length === 0) return false;
  
  // Check if current experience exists (no to_date or "Present")
  const currentExp = experiences[0];
  if (!currentExp.to_date || 
      currentExp.to_date.toLowerCase().includes('present') ||
      currentExp.to_date.toLowerCase().includes('actuel')) {
    return true;
  }
  return false;
}

function isChomeur(person) {
  // Consider unemployed if no current job and job_title suggests unemployment
  if (!isCurrentlyWorking(person.experiences || [])) {
    // Check if job_title contains keywords like "étudiant", "chercheur", etc.
    const title = (person.job_title || '').toLowerCase();
    const unemployedKeywords = ['étudiant', 'student', 'chercheur', 'recherche'];
    if (unemployedKeywords.some(keyword => title.includes(keyword))) {
      return true;
    }
  }
  return false;
}

function cleanCompanyName(companyName) {
  if (!companyName) return null;
  // Remove common suffixes and clean
  return companyName
    .replace(/\s+(Inc|LLC|Ltd|Corp|SA|SARL|EURL)\.?$/i, '')
    .trim();
}

// API Routes

// Get all statistics
app.get('/api/stats', async (req, res) => {
  try {
    const persons = await Person.find({});
    
    // Analyze data
    const stats = {
      total: persons.length,
      byPromo: {},
      working: 0,
      unemployed: 0,
      companies: {},
      totalCompanies: 0
    };
    
    persons.forEach(person => {
      // Extract promo
      const promo = extractPromoFromEducation(person.educations || []);
      if (promo) {
        stats.byPromo[promo] = (stats.byPromo[promo] || 0) + 1;
      }
      
      // Check employment status
      if (isCurrentlyWorking(person.experiences || [])) {
        stats.working++;
        // Track companies
        const currentExp = person.experiences[0];
        if (currentExp && currentExp.institution_name) {
          const company = cleanCompanyName(currentExp.institution_name);
          if (company) {
            stats.companies[company] = (stats.companies[company] || 0) + 1;
          }
        }
      }
      
      if (isChomeur(person)) {
        stats.unemployed++;
      }
    });
    
    // Convert companies object to sorted array
    const companiesArray = Object.entries(stats.companies)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20); // Top 20
    
    stats.topCompanies = companiesArray;
    stats.totalCompanies = Object.keys(stats.companies).length;
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get students by promo
app.get('/api/promo/:year', async (req, res) => {
  try {
    const { year } = req.params;
    const persons = await Person.find({});
    
    const students = persons.filter(person => {
      const promo = extractPromoFromEducation(person.educations || []);
      return promo === year;
    }).map(person => ({
      name: person.name,
      linkedin_url: person.linkedin_url,
      job_title: person.job_title,
      company: person.company,
      isWorking: isCurrentlyWorking(person.experiences || []),
      isUnemployed: isChomeur(person),
      currentCompany: person.experiences && person.experiences[0] 
        ? person.experiences[0].institution_name 
        : null
    }));
    
    res.json({ year, students, count: students.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all promos
app.get('/api/promos', async (req, res) => {
  try {
    const persons = await Person.find({});
    const promos = {};
    
    persons.forEach(person => {
      const promo = extractPromoFromEducation(person.educations || []);
      if (promo) {
        if (!promos[promo]) {
          promos[promo] = {
            year: promo,
            total: 0,
            working: 0,
            unemployed: 0
          };
        }
        promos[promo].total++;
        if (isCurrentlyWorking(person.experiences || [])) {
          promos[promo].working++;
        }
        if (isChomeur(person)) {
          promos[promo].unemployed++;
        }
      }
    });
    
    res.json(Object.values(promos).sort((a, b) => b.year.localeCompare(a.year)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search students
app.get('/api/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }
    
    const persons = await Person.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { job_title: { $regex: q, $options: 'i' } },
        { company: { $regex: q, $options: 'i' } }
      ]
    }).limit(50);
    
    res.json(persons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Chatbot endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.json({ answer: "Veuillez poser une question." });
    }
    
    const questionLower = question.toLowerCase();
    const persons = await Person.find({});
    
    // Simple rule-based chatbot
    let answer = "Je n'ai pas compris votre question.";
    
    // Questions about total students
    if (questionLower.includes('combien') && questionLower.includes('étudiant')) {
      answer = `Il y a ${persons.length} étudiants EMSI dans la base de données.`;
    }
    // Questions about working students
    else if (questionLower.includes('qui travaille') || 
             (questionLower.includes('combien') && questionLower.includes('travaille'))) {
      const working = persons.filter(p => isCurrentlyWorking(p.experiences || [])).length;
      answer = `${working} étudiants travaillent actuellement.`;
    }
    // Questions about unemployed
    else if (questionLower.includes('chômeur') || questionLower.includes('sans emploi')) {
      const unemployed = persons.filter(p => isChomeur(p)).length;
      answer = `${unemployed} étudiants sont au chômage ou en recherche.`;
    }
    // Questions about companies
    else if (questionLower.includes('entreprise') || questionLower.includes('company')) {
      const companies = {};
      persons.forEach(person => {
        if (isCurrentlyWorking(person.experiences || [])) {
          const exp = person.experiences[0];
          if (exp && exp.institution_name) {
            const company = cleanCompanyName(exp.institution_name);
            if (company) {
              companies[company] = (companies[company] || 0) + 1;
            }
          }
        }
      });
      
      const topCompanies = Object.entries(companies)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => `${name} (${count} étudiants)`)
        .join(', ');
      
      answer = `Les principales entreprises qui emploient des étudiants EMSI sont : ${topCompanies}.`;
    }
    // Questions about promo
    else if (questionLower.includes('promo') || questionLower.includes('promotion')) {
      const promos = {};
      persons.forEach(person => {
        const promo = extractPromoFromEducation(person.educations || []);
        if (promo) {
          promos[promo] = (promos[promo] || 0) + 1;
        }
      });
      const promoList = Object.entries(promos)
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([year, count]) => `Promo ${year}: ${count} étudiants`)
        .join(', ');
      answer = `Répartition par promo : ${promoList}.`;
    }
    
    res.json({ answer });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

