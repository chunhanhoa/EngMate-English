const BaseRepository = require('./BaseRepository');
const VocabularyWord = require('../models/VocabularyWord');
const Topic = require('../models/Topic');


class VocabularyRepository extends BaseRepository {
  constructor() {
    super(VocabularyWord);
    this.topicModel = Topic;
  }


  async findPublishedTopics() {
    return this.topicModel.find({ IsPublished: true }).sort({ ID_CD: 1 });
  }

  async findTopicById(topicId) {
    return this.topicModel.findOne({ ID_CD: topicId });
  }


  async findWordsByTopic(topicId, page = 1, limit = 50) {
    return this.findWithPagination(
      { ID_CD: topicId },
      page,
      limit,
      { ID_TV: 1 }
    );
  }


  async findWordById(wordId) {
    return this.findOne({ ID_TV: wordId });
  }


  async findRelatedWords(topicId, excludeWordId, limit = 5) {
    return this.findAll(
      { ID_CD: topicId, ID_TV: { $ne: excludeWordId } },
      { limit }
    );
  }


  async toggleFavorite(wordId) {
    const word = await this.findWordById(wordId);
    if (!word) return null;
    
    word.IsFavorite = !word.IsFavorite;
    return word.save();
  }


  async searchWords(query, filters = {}, page = 1, limit = 20) {
    const searchFilter = {};
    
    if (filters.category) {
      searchFilter.TopicName = new RegExp(filters.category, 'i');
    }
    if (filters.level) {
      searchFilter.Level_TV = filters.level;
    }
    if (query) {
      searchFilter.$or = [
        { Word_TV: new RegExp(query, 'i') },
        { Meaning_TV: new RegExp(query, 'i') }
      ];
    }
    
    return this.findWithPagination(searchFilter, page, limit, { ID_TV: 1 });
  }


  async countByTopic(topicId) {
    return this.count({ ID_CD: topicId });
  }

 
  async getSampleWords(limit = 5) {
    return this.findAll({}, { limit });
  }



  async getNextId() {
    const result = await this.model.findOne().sort({ ID_TV: -1 });
    return result ? result.ID_TV + 1 : 1;
  }


  async createWord(data) {
    if (!data.ID_TV) {
      data.ID_TV = await this.getNextId();
    }
    return this.create(data);
  }

 
  async updateWord(id, data) {
  
    let word = await this.findOne({ ID_TV: parseInt(id) });
    
  
    if (!word && id.match(/^[0-9a-fA-F]{24}$/)) {
      word = await this.findById(id);
    }

    if (!word) {
      throw new Error('Không tìm thấy từ vựng');
    }

 
    return this.update(word._id, data);
  }


  async deleteWord(id) {
   
    let word = await this.findOne({ ID_TV: parseInt(id) });
    
    
    if (!word && id.match(/^[0-9a-fA-F]{24}$/)) {
      word = await this.findById(id);
    }

    if (!word) {
      throw new Error('Không tìm thấy từ vựng');
    }

    return this.delete(word._id);
  }
}

module.exports = new VocabularyRepository();
