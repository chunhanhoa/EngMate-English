const BaseRepository = require('./BaseRepository');
const Grammar = require('../models/Grammar');


class GrammarRepository extends BaseRepository {
  constructor() {
    super(Grammar);
  }


  async findAllGrammar(filter = {}) {
    return this.findAll(filter, { sort: { createdAt: -1 } });
  }

 
  async findGrammarById(id) {
    
    let grammar = await this.findOne({ ID_NP: parseInt(id) });
    
    
    if (!grammar) {
      grammar = await this.findById(id);
    }
    
    return grammar;
  }


  async getCategories() {
    return this.model.distinct('category');
  }


  async findByLevel(level) {
    return this.findAll({ level }, { sort: { createdAt: -1 } });
  }


  async findByCategory(category) {
    return this.findAll({ category }, { sort: { createdAt: -1 } });
  }

  async getNextId() {
    const result = await this.model.findOne().sort({ ID_NP: -1 });
    return result ? (result.ID_NP || 0) + 1 : 1;
  }

 
  async createGrammar(data) {
    if (!data.ID_NP) {
      data.ID_NP = await this.getNextId();
    }
    return this.create(data);
  }

 
  async updateGrammar(id, data) {
    
    let grammar = await this.model.findOneAndUpdate(
      { ID_NP: parseInt(id) },
      data,
      { new: true }
    );
    
    
    if (!grammar) {
      grammar = await this.update(id, data);
    }
    
    return grammar;
  }

 
  async deleteGrammar(id) {
    
    let grammar = await this.model.findOneAndDelete({ ID_NP: parseInt(id) });
    
    
    if (!grammar) {
      grammar = await this.delete(id);
    }
    
    return grammar;
  }


  async getStatsByLevel() {
    const allGrammar = await this.findAll();
    const levelStats = {};
    
    allGrammar.forEach(grammar => {
      const level = grammar.Level || grammar.level || 'Unknown';
      if (!levelStats[level]) {
        levelStats[level] = { count: 0, sampleTitles: [] };
      }
      levelStats[level].count++;
      if (levelStats[level].sampleTitles.length < 3) {
        levelStats[level].sampleTitles.push(grammar.Title_NP || grammar.title);
      }
    });
    
    return levelStats;
  }
}

module.exports = new GrammarRepository();
