import { SettingsRepository } from "../repository/settings.repository";
import { AppError } from "../utils/app.error";

import { verifyPassword,hashPassword } from "../utils/password";

type EditUserInput = {
  firstName?: string;
  lastName?: string;
  currentPassword?: string;
  newPassword?: string;
};
type EditCompany = {
   slug:string,
  domain:string,
  description:string,
  logoUrl:string
}
export class SettingsService {
    static async editUser(userId:string, input: EditUserInput){
        const user = await SettingsRepository.getUser(userId)
        if (!user) {
            throw new AppError(404,"User does not exist to update");
            
        }
    const updateData: {
    firstName?: string;
    lastName?: string;
    passwordHash?: string;
  } = {};

  
  if (input.firstName !== undefined) {
    updateData.firstName = input.firstName;
  }

  if (input.lastName !== undefined) {
    updateData.lastName = input.lastName;
  }

  if (input.newPassword !== undefined) {
    if (!input.currentPassword || input.currentPassword.length === 0) {
      throw new AppError(403,"Current password is required");
    }

    const valid = await verifyPassword(
      input.currentPassword,
      user.passwordHash,
    );

    if (!valid) {
      throw new AppError(403,"Current password is incorrect");
    }
    updateData.passwordHash = await hashPassword(input.newPassword);
}
         return SettingsRepository.updateUser(userId, updateData);
    }

    
    static async editCompany(userId:string,input:EditCompany){
        const user = await SettingsRepository.getUser(userId)
        if (!user) {
            throw new AppError(404,"User does not exist to update");
            
        }
         const updateData: {
    slug?:string,
    domain?:string,
    description?:string,
    logoUrl?:string
  } = {}
   if (input.slug !== undefined) {
    updateData.slug = input.slug;
  }

  if (input.domain !== undefined) {
    updateData.domain = input.domain;
  }
   if (input.description !== undefined) {
    updateData.description = input.description;
  }
   if (input.logoUrl !== undefined) {
    updateData.logoUrl = input.logoUrl;
  }
  return SettingsRepository.editCompany(userId,updateData)
    }
}