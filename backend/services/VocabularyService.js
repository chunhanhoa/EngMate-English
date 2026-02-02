const vocabularyRepository = require('../repositories/VocabularyRepository');


class VocabularyService {
  constructor() {
    this.vocabularyRepository = vocabularyRepository;
  }


  async getTopics() {
    return this.vocabularyRepository.findPublishedTopics();
  }

 
  async getTopicWithWords(topicId, page = 1, limit = 50) {
   
    const topic = await this.vocabularyRepository.findTopicById(topicId);
    if (!topic) {
      throw { statusCode: 404, message: 'Topic not found' };
    }


    const result = await this.vocabularyRepository.findWordsByTopic(
      topicId,
      page,
      limit
    );

    return {
      topic,
      vocabularies: result.data,
      pagination: result.pagination
    };
  }


  async getWordDetails(wordId) {
    const vocabulary = await this.vocabularyRepository.findWordById(wordId);
    if (!vocabulary) {
      throw { statusCode: 404, message: 'Vocabulary not found' };
    }

    const relatedWords = await this.vocabularyRepository.findRelatedWords(
      vocabulary.ID_CD,
      wordId
    );

    return {
      vocabulary,
      relatedWords
    };
  }


  async toggleFavorite(wordId) {
    const vocabulary = await this.vocabularyRepository.toggleFavorite(wordId);
    if (!vocabulary) {
      throw { statusCode: 404, message: 'Vocabulary not found' };
    }

    return {
      success: true,
      isFavorite: vocabulary.IsFavorite,
      message: vocabulary.IsFavorite ? 'Added to favorites' : 'Removed from favorites'
    };
  }


  async searchVocabularies({ category, level, search, page = 1, limit = 20 }) {
    const result = await this.vocabularyRepository.searchWords(
      search,
      { category, level },
      page,
      limit
    );

    return {
      vocabularies: result.data,
      pagination: result.pagination
    };
  }


  async getDebugInfo() {
    const topics = await this.vocabularyRepository.topicModel.find({}).limit(5);
    const vocabularies = await this.vocabularyRepository.getSampleWords(5);
    const allVocabs = await this.vocabularyRepository.findAll();

    const topicStats = {};
    allVocabs.forEach(vocab => {
      if (!topicStats[vocab.ID_CD]) {
        topicStats[vocab.ID_CD] = {
          count: 0,
          topicName: vocab.TopicName,
          sampleWords: []
        };
      }
      topicStats[vocab.ID_CD].count++;
      if (topicStats[vocab.ID_CD].sampleWords.length < 3) {
        topicStats[vocab.ID_CD].sampleWords.push(vocab.Word_TV);
      }
    });

    return {
      totalTopics: await this.vocabularyRepository.topicModel.countDocuments({}),
      totalVocabularies: await this.vocabularyRepository.count({}),
      sampleTopics: topics,
      sampleVocabularies: vocabularies,
      topicStats
    };
  }

  async createWord(data) {
    return this.vocabularyRepository.createWord(data);
  }


  async updateWord(id, data) {
    return this.vocabularyRepository.updateWord(id, data);
  }

  async deleteWord(id) {
    return this.vocabularyRepository.deleteWord(id);
  }
}

module.exports = new VocabularyService();
