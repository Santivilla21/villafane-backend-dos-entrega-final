import User from '../dao/models/user.model.js';
import { CurrentUserDTO, UserResponseDTO, UserListDTO } from '../dto/user.dto.js';

class UserRepository {
    async create(userData) {
        const user = await User.create(userData);
        return new UserResponseDTO(user);
    }

    async findById(id) {
        const user = await User.findById(id).populate('cart');
        return user;
    }

    async findByEmail(email) {
        const user = await User.findOne({ email }).populate('cart');
        return user;
    }

    async findAll() {
        const users = await User.find().select('-password -resetPasswordToken');
        return users.map(user => new UserListDTO(user));
    }

    async update(id, updateData) {
        const user = await User.findByIdAndUpdate(id, updateData, { new: true });
        return user;
    }

    async delete(id) {
        return await User.findByIdAndDelete(id);
    }

    async setResetToken(email, token, expires) {
        return await User.findOneAndUpdate(
            { email },
            {
                resetPasswordToken: token,
                resetPasswordExpires: expires
            },
            { new: true }
        );
    }

    async findByResetToken(token) {
        return await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });
    }

    async clearResetToken(userId) {
        return await User.findByIdAndUpdate(
            userId,
            {
                $unset: {
                    resetPasswordToken: 1,
                    resetPasswordExpires: 1
                }
            },
            { new: true }
        );
    }

    async updateLastConnection(userId) {
        return await User.findByIdAndUpdate(
            userId,
            { lastConnection: new Date() },
            { new: true }
        );
    }
    async getCurrentUser(userId) {
        const user = await User.findById(userId).populate('cart');
        if (!user) return null;
        return new CurrentUserDTO(user);
    }
}

export default new UserRepository();