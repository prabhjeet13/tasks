import { Request,Response,NextFunction } from "express";
import jwt , {JwtPayload} from "jsonwebtoken";
import prisma from "../prisma";
import dotenv from "dotenv"
dotenv.config();
export const Auth =  (req:Request,res:Response,next:NextFunction) => {
    try {
        const token = req.headers.authorization ? req.headers.authorization.split(" ")[1] : null;
        if(!token)
         {
           return res.status(401).json({
            flag: 0,
            flag_message: 'token is missing'
           })
         }

         try {
            const tokenDecode = jwt.verify(token,process.env.ACC_TOKEN_SECRET as string) as JwtPayload;
            (req as any).user = tokenDecode; 
         } catch(err)
         {  
            return res.status(401).json({
                flag: 0,
                flag_message: 'Invalid-token'
            })
         }

         
         next();

    }catch(error)
    {
        return res.status(500).json({
            flag: 0,
            flag_message: 'something went wrong'
        })
    }
}
 

export const RefTokenAuth = async (req:Request,res:Response,next:NextFunction) => {
    try {
        const token = req.headers.authorization ? req.headers.authorization.split(" ")[1] : null;

        if(!token)
         {
           return res.status(401).json({
            flag: 0,
            flag_message: 'token is missing'
           })
         }

         try {
            const tokenDecode = jwt.verify(token,process.env.REF_TOKEN_SECRET as string) as JwtPayload;
            
            const existUser  = await prisma.user.findFirst({
                where: {
                   Id: tokenDecode.UserId
                }
            });

            if (!existUser) {
                    return res.status(401).json({  flag : 0,
                        flag_message : "Invalid-token" 
                    });
            }  

            if(existUser.RefreshToken !== token)
            {
                 return res.status(401).json({  flag : 0,
                        flag_message : "Invalid-token" 
                    });
            }            
                        
            (req as any).user = tokenDecode; 
         } catch(err)
         {  
            return res.status(401).json({
                flag: 0,
                flag_message: 'Invalid-token'
            })
         }

         
         next();

    }catch(error)
    {
        return res.status(500).json({
            flag: 0,
            flag_message: 'something went wrong'
        })
    }
}
 
