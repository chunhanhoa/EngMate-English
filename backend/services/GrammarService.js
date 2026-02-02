const grammarRepository = require('../repositories/GrammarRepository');


class GrammarService {
  constructor() {
    this.grammarRepository = grammarRepository;
  }


  async getAllGrammar({ category, level }) {
    const filter = {};
    if (category) filter.category = category;
    if (level) filter.level = level;

    return this.grammarRepository.findAllGrammar(filter);
  }


  async getGrammarById(id) {
    const grammar = await this.grammarRepository.findGrammarById(id);
    if (!grammar) {
      throw { statusCode: 404, message: 'Không tìm thấy ngữ pháp' };
    }

    return grammar;
  }

 
  async getCategories() {
    return this.grammarRepository.getCategories();
  }


  async createGrammar(data) {
    const grammar = await this.grammarRepository.createGrammar(data);
    return {
      message: 'Thêm ngữ pháp thành công',
      grammar
    };
  }


  async updateGrammar(id, data) {
    const grammar = await this.grammarRepository.updateGrammar(id, data);
    if (!grammar) {
      throw { statusCode: 404, message: 'Không tìm thấy ngữ pháp' };
    }

    return {
      message: 'Cập nhật ngữ pháp thành công',
      grammar
    };
  }


  async deleteGrammar(id) {
    const grammar = await this.grammarRepository.deleteGrammar(id);
    if (!grammar) {
      throw { statusCode: 404, message: 'Không tìm thấy ngữ pháp' };
    }

    return {
      message: 'Xóa ngữ pháp thành công'
    };
  }


  async getDebugInfo() {
    const allGrammar = await this.grammarRepository.findAll();
    const levelStats = await this.grammarRepository.getStatsByLevel();

    return {
      totalGrammar: allGrammar.length,
      sampleGrammar: allGrammar.slice(0, 5),
      levelStats,
      debug: {
        hasData: allGrammar.length > 0,
        firstItem: allGrammar[0] || null
      }
    };
  }
}

module.exports = new GrammarService();
