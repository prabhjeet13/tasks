import prisma from '../prisma';
import bcrypt from "bcrypt";
import jwt  from "jsonwebtoken";
import dotenv from "dotenv"
dotenv.config();
import { Request,Response,NextFunction } from "express";

export const Signup = async (req:Request,res:Response,next:NextFunction) => {
    try {   
       const {Username,Password,Email} = req.body;
       
    const existUsername = await prisma.user.findFirst({where : {Username : Username}});
       
    if (existUsername) {
           return res.status(409).json({  flag : 0,
             flag_message : "Username Already exists" 
           });
    }  

    const existUserEmail = await prisma.user.findFirst({where : {Email : Email}});
       
    if (existUserEmail) {
           return res.status(409).json({  flag : 0,
             flag_message : "User Email Already exists" 
           });
    }  
        

       const hashPassword = await bcrypt.hash(Password,10);

       await prisma.user.create({
          data : {
            Username: Username,
            Email : Email,
            Password : hashPassword          
        }
       });

       return res.status(201).json({
           flag : 1,
           flag_message : 'user created'
       })


    }catch(error) {
        return res.status(500).json({
            flag : 0,
            flag_message : (error as any).message || "something went wrong"
        })
    }
}

export const Signin = async (req:Request,res:Response,next:NextFunction) => {
    try {
        
        const { identifier, password } = req.body;
     
        const existUser  = await prisma.user.findFirst({
                where: {
                    OR: [
                    { Username: identifier },
                    { Email: identifier }
                    ]
                }
              });

       if (!existUser) {
           return res.status(409).json({  flag : 0,
             flag_message : "User does not exists" 
           });
       }  



       if(await bcrypt.compare(password,existUser.Password))
       {

          const tokenPayload = {
               UserId: existUser.Id,
               Username : existUser.Username,
               Email : existUser.Email
          };

          const accesstoken = jwt.sign(tokenPayload,process.env.ACC_TOKEN_SECRET as string,{
            expiresIn : '15m'
          })

          const Reftoken = jwt.sign(tokenPayload,process.env.REF_TOKEN_SECRET as string,{
            expiresIn : '7d'
          })

          await prisma.user.update({where : {Id: existUser.Id},data : {RefreshToken : Reftoken}});
         
          (existUser as any).Password = undefined;
          return res.status(202).json({
            flag : 1,
            flag_message : "login successfully",
            access_token : accesstoken,
            refresh_token : Reftoken,
            userdata : existUser
          })  
       } else {
           return res.status(409).json({  flag : 0,
             flag_message : "Wrong password" 
           });
       }
    
    
    }catch(error)
    {
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}

export const RefreshToken = async (req:Request,res:Response,next:NextFunction) => {
    try {
        
        const {UserId} = (req as any).user;

        const existUser  = await prisma.user.findFirst({
                where: {
                    Id: UserId
                }
              });

       if (!existUser) {
           return res.status(409).json({  flag : 0,
             flag_message : "User does not exists" 
           });
       }  


          const tokenPayload = {
               UserId: existUser.Id,
               Username : existUser.Username,
               Email : existUser.Email
          };

          const accesstoken = jwt.sign(tokenPayload,process.env.ACC_TOKEN_SECRET as string,{
            expiresIn : '15m'
          })

          return res.status(202).json({
            flag : 1,
            flag_message : "token fetchd successfully",
            access_token : accesstoken 
         })   
    }catch(error)
    {
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}

export const Logout = async (req:Request,res:Response,next:NextFunction) => {
    try {
        
        
        const {UserId} = (req as any).user;

        const existUser  = await prisma.user.findFirst({
                where: {Id : UserId }});

       if (!existUser) {
           return res.status(409).json({  flag : 0,
             flag_message : "User does not exists" 
           });
       }  

       await prisma.user.update({where : {Id: UserId},data : {RefreshToken : null}});

       return res.status(202).json({
          flag : 1,
          flag_message: 'logout done.'
       })
    
    }catch(error)
    {
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}




