class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findById(id) {
    return this.model.findById(id);
  }

  async findOne(filter) {
    return this.model.findOne(filter);
  }

 
  async findAll(filter = {}, options = {}) {
    const { sort, limit, skip, select } = options;
    
    let query = this.model.find(filter);
    
    if (sort) query = query.sort(sort);
    if (limit) query = query.limit(limit);
    if (skip) query = query.skip(skip);
    if (select) query = query.select(select);
    
    return query;
  }

 
  async create(data) {
    const document = new this.model(data);
    return document.save();
  }

 
  async update(id, data) {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

 
  async delete(id) {
    return this.model.findByIdAndDelete(id);
  }


  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }

 
  async exists(filter) {
    const count = await this.count(filter);
    return count > 0;
  }


  async findWithPagination(filter = {}, page = 1, limit = 20, sort = {}) {
    const skip = (page - 1) * limit;
    
    const [data, total] = await Promise.all([
      this.findAll(filter, { sort, limit, skip }),
      this.count(filter)
    ]);
    
    return {
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

module.exports = BaseRepository;
