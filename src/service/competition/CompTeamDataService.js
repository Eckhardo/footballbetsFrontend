import http from "@/service/http-common.js";

class TeamDataService {


    get(id) {
        return http.get(`/compTeam/${id}`);
    }

    create(data) {
        console.log("post compTeams", JSON.stringify(data));
        return http.post("/compTeams", data);
    }

    delete(id) {
        return http.delete(`/compTeams/${id}`);
    }

    findAllForComp(compId) {
        return http.get(`/compTeams?competitionId=${compId}`);
    }

    findAllRegAndUnregForComp(compId) {
        return http.get(`/compTeams/${compId}/teams`);
    }
}

export default new TeamDataService();