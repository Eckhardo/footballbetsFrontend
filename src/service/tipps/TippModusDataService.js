import http from "../http-common.js";

class TippModusDataService {
    getModiTypes() {
        return http.get(`/tippModus/types`);
    }
    getModiForCommunity(communityId) {
        return http.get(`/tippModus?communityId=${communityId}`);
    }
    create(modus) {
        modus.id=null;
        console.log("create new Modus", JSON.stringify(modus));
            return http.post("/tippModus", modus);
    }

    update(id, modus) {
        console.log("Update modus id", id);
             return http.put(`/tippModus/${id}`, modus);


    }
    findByMatchdayAndCompMemb(matchdayId, compMembId) {
        console.log("findByMatchdayAndCompMemb:", matchdayId);
        const dto = http.get(`/tippConfig/${matchdayId}/compMemb/${compMembId}`);
        console.log("dto:", JSON.stringify(dto));
        return dto;
    }
    delete(id) {
        return http.delete(`/tippModus/${id}`);
    }


  getOne(id) {
      return http.get(`/tippModus/${id}`);
    }
}
export default new TippModusDataService();